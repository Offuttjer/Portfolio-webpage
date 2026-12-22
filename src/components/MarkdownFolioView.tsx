import { useEffect, useState, type ReactNode } from 'react';
import type { ProjectPlaceholderSlot } from '../data/manorData';
import {
  parseFolioMarkdown,
  type MarkdownInlineToken,
} from '../utils/folioMarkdown';
import type { LightboxImageItem } from '../utils/lightbox';
import { isValidPlainTextAsset } from '../utils/safeLock';
import { VaultClueHitzone } from './VaultClueHitzone';

interface MarkdownFolioViewProps {
  project: ProjectPlaceholderSlot;
  onClose: () => void;
  topSlot?: ReactNode;
  onOpenLightbox?: (items: readonly LightboxImageItem[], initialIndex: number) => void;
}

function InlineTokens({ tokens }: { tokens: MarkdownInlineToken[] }) {
  return (
    <>
      {tokens.map((token, idx) => {
        if (token.type === 'boldItalic') {
          return (
            <strong key={idx} className="font-semibold italic text-[#f3e6cc]">
              {token.value}
            </strong>
          );
        }
        if (token.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-[#f3e6cc]">
              {token.value}
            </strong>
          );
        }
        if (token.type === 'italic') {
          return (
            <em key={idx} className="italic text-[#e9dec9]">
              {token.value}
            </em>
          );
        }
        if (token.type === 'code') {
          return (
            <code
              key={idx}
              className="rounded-xs bg-[#120e0b]/85 px-0.5 font-mono text-[0.88em] text-[#d9b56d]"
            >
              {token.value}
            </code>
          );
        }
        return <span key={idx}>{token.value}</span>;
      })}
    </>
  );
}

function GalleryImageFrame({
  src,
  alt,
  caption,
  wide,
  isThreeCol,
  testId,
  onOpen,
}: {
  src: string;
  alt: string;
  caption?: string;
  wide?: boolean;
  isThreeCol: boolean;
  testId: string;
  onOpen?: () => void;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <figure
      className={`group flex flex-col overflow-hidden rounded-sm border border-[rgba(197,155,83,0.24)] bg-[#120e0b] transition-colors ${
        !failed && onOpen ? 'hover:border-[#c59b53]/65' : ''
      } ${isThreeCol ? 'p-2' : 'p-2.5'} ${
        wide ? (isThreeCol ? 'sm:col-span-3' : 'sm:col-span-2') : ''
      }`}
    >
      <div className="flex flex-1 items-center justify-center">
        {failed ? (
          <div
            role="img"
            aria-label={alt}
            data-testid={`${testId}-fallback`}
            className={`flex w-full flex-col items-center justify-center gap-2 rounded-xs border border-[rgba(197,155,83,0.18)] bg-gradient-to-b from-[#1e1712] to-[#120e0b] px-3 py-8 text-center ${
              wide ? 'min-h-[160px]' : 'min-h-[180px]'
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6 text-[#c59b53]/70"
            >
              <path
                d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V3.5Z"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M14 3.5v4h4M9.5 12h5M9.5 15.5h4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-mono text-[10.5px] leading-snug text-[#a8967c]">
              Image unavailable
            </span>
          </div>
        ) : onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Zoom image: ${caption ?? alt}`}
            data-testid={`${testId}-zoom-btn`}
            className="relative flex w-full cursor-zoom-in items-center justify-center rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              data-testid={testId}
              onError={() => setFailed(true)}
              className={`w-full object-contain ${
                wide ? 'max-h-[260px]' : 'max-h-[280px]'
              }`}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded-xs border border-[rgba(197,155,83,0.45)] bg-[#120e0b]/85 text-[#f3d188] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
            >
              <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                <circle cx="7" cy="7" r="4.2" stroke="currentColor" strokeWidth="1.4" />
                <path
                  d="M10.2 10.2 13.5 13.5M7 5.2v3.6M5.2 7h3.6"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </button>
        ) : (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            data-testid={testId}
            onError={() => setFailed(true)}
            className={`w-full object-contain ${
              wide ? 'max-h-[260px]' : 'max-h-[280px]'
            }`}
          />
        )}
      </div>
      {caption && (
        <figcaption
          title={caption}
          className={`mt-2 truncate text-center font-mono text-[#a8967c] ${
            isThreeCol ? 'text-[10px] tracking-[-0.02em]' : 'text-[11px]'
          }`}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function MarkdownFolioView({
  project,
  onClose,
  topSlot,
  onOpenLightbox,
}: MarkdownFolioViewProps) {
  const [markdown, setMarkdown] = useState<string>(project.markdownFallback ?? '');
  const [storyText, setStoryText] = useState<string>('');

  useEffect(() => {
    setMarkdown(project.markdownFallback ?? '');
    if (!project.markdownAssetUrl) return;
    let active = true;
    fetch(project.markdownAssetUrl)
      .then(async (res) => {
        if (!res.ok) return null;
        const contentType = res.headers.get('content-type');
        const text = await res.text();
        return isValidPlainTextAsset(text, contentType) ? text.trim() : null;
      })
      .then((validText) => {
        if (active && validText) {
          setMarkdown(validText);
        }
      })
      .catch(() => {
        // Keep bundled fallback if fetch fails
      });
    return () => {
      active = false;
    };
  }, [project.markdownFallback, project.markdownAssetUrl]);

  useEffect(() => {
    setStoryText('');
    if (!project.storyAssetUrl) return;
    let active = true;
    fetch(project.storyAssetUrl)
      .then(async (res) => {
        if (!res.ok) return null;
        const contentType = res.headers.get('content-type');
        const text = await res.text();
        return isValidPlainTextAsset(text, contentType) ? text.trim() : null;
      })
      .then((validText) => {
        if (active && validText) {
          setStoryText(validText);
        }
      })
      .catch(() => {
        // Keep fallback paragraphs or note if story file is not present
      });
    return () => {
      active = false;
    };
  }, [project.storyAssetUrl]);

  const blocks = parseFolioMarkdown(markdown);

  const galleryLightboxItems: LightboxImageItem[] = (project.galleryImages ?? []).map(
    (img) => ({ src: img.src, alt: img.alt, caption: img.caption })
  );

  const renderGallery = () =>
    project.galleryImages && project.galleryImages.length > 0 ? (
      <div
        data-testid={`${project.id}-gallery`}
        className={`grid grid-cols-1 gap-3 ${
          project.galleryColumns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
        }`}
      >
        {project.galleryImages.map((item, imgIdx) => (
          <GalleryImageFrame
            key={imgIdx}
            src={item.src}
            alt={item.alt}
            caption={item.caption}
            wide={item.wide}
            isThreeCol={project.galleryColumns === 3}
            testId={`${project.id}-gallery-img-${imgIdx}`}
            onOpen={
              onOpenLightbox
                ? () => onOpenLightbox(galleryLightboxItems, imgIdx)
                : undefined
            }
          />
        ))}
      </div>
    ) : null;

  const renderBlock = (block: (typeof blocks)[number], index: number) => {
    if (block.type === 'h2') {
      return (
        <h3
          key={index}
          className="font-display text-xl font-semibold tracking-wide text-[#d9b56d] sm:text-2xl"
        >
          {block.text}
        </h3>
      );
    }

    if (block.type === 'h3') {
      return (
        <h4
          key={index}
          className="pt-1 font-display text-lg font-semibold text-[#e9dec9]"
        >
          {block.text}
        </h4>
      );
    }

    if (block.type === 'hr') {
      return (
        <hr
          key={index}
          className="my-2 border-t border-[rgba(197,155,83,0.22)]"
        />
      );
    }

    if (block.type === 'list') {
      return (
        <ul
          key={index}
          className="list-disc space-y-2.5 pl-5 marker:text-[#c59b53]"
        >
          {block.items.map((itemTokens, itemIdx) => (
            <li
              key={itemIdx}
              className="pl-1 font-body text-[15px] leading-relaxed text-[#e9dec9]/88"
            >
              <InlineTokens tokens={itemTokens} />
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p
        key={index}
        className="font-body text-[15.5px] leading-relaxed text-[#e9dec9]/92"
      >
        <InlineTokens tokens={block.tokens} />
      </p>
    );
  };

  let galleryInsertIndex = 0;
  if (project.galleryAfterDescription && project.galleryImages?.length) {
    const descIdx = blocks.findIndex(
      (b) => b.type === 'h2' && /^description$/i.test(b.text.trim())
    );
    if (descIdx !== -1) {
      const nextH2Offset = blocks
        .slice(descIdx + 1)
        .findIndex((b) => b.type === 'h2');
      galleryInsertIndex =
        nextH2Offset === -1 ? blocks.length : descIdx + 1 + nextH2Offset;
    }
  }

  return (
    <div
      data-testid={`${project.id}-folio-modal`}
      className="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      {/* Fixed Header */}
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[rgba(197,155,83,0.24)] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c59b53]">
            {project.placeholderTag}
          </p>
          <h2
            id="folio-modal-title"
            className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#e9dec9] sm:text-3xl"
          >
            {project.title}
          </h2>
          {project.subtitle && (
            <p className="mt-1 font-body text-sm text-[#a8967c]">
              {project.subtitle}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${project.title} folio`}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#120e0b] font-mono text-sm text-[#a8967c] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
        >
          ✕
        </button>
      </div>

      {/* Bounded Scrollable Markdown Body */}
      <div
        data-testid={`${project.id}-scroll-body`}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto py-5 pr-2"
      >
        {topSlot}

        {!project.galleryAfterDescription && renderGallery()}

        {project.previewImageUrl && (
          <div className="group flex items-center justify-center rounded-sm border border-[rgba(197,155,83,0.24)] bg-[#120e0b] p-3 transition-colors hover:border-[#c59b53]/65">
            {onOpenLightbox ? (
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    [
                      {
                        src: project.previewImageUrl!,
                        alt: project.previewImageAlt ?? `${project.title} preview`,
                        caption: project.title,
                      },
                    ],
                    0
                  )
                }
                aria-label={`Zoom image: ${project.previewImageAlt ?? `${project.title} preview`}`}
                data-testid={`${project.id}-preview-image-zoom-btn`}
                className="relative flex w-full cursor-zoom-in items-center justify-center rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
              >
                <img
                  src={project.previewImageUrl}
                  alt={project.previewImageAlt ?? `${project.title} preview`}
                  referrerPolicy="no-referrer"
                  data-testid={`${project.id}-preview-image`}
                  className="max-h-[280px] w-full object-contain"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded-xs border border-[rgba(197,155,83,0.45)] bg-[#120e0b]/85 text-[#f3d188] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                    <circle cx="7" cy="7" r="4.2" stroke="currentColor" strokeWidth="1.4" />
                    <path
                      d="M10.2 10.2 13.5 13.5M7 5.2v3.6M5.2 7h3.6"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </button>
            ) : (
              <img
                src={project.previewImageUrl}
                alt={project.previewImageAlt ?? `${project.title} preview`}
                referrerPolicy="no-referrer"
                data-testid={`${project.id}-preview-image`}
                className="max-h-[280px] w-full object-contain"
              />
            )}
          </div>
        )}

        {project.galleryAfterDescription && project.galleryImages?.length ? (
          <>
            {blocks
              .slice(0, galleryInsertIndex)
              .map((block, index) => renderBlock(block, index))}
            {renderGallery()}
            {blocks
              .slice(galleryInsertIndex)
              .map((block, index) => renderBlock(block, galleryInsertIndex + index))}
          </>
        ) : (
          blocks.map((block, index) => renderBlock(block, index))
        )}

        {project.storySection && (() => {
          const parsedStanzas = storyText
            ? storyText
                .split(/\r?\n\s*\r?\n/)
                .map((chunk) => chunk.trim())
                .filter(Boolean)
            : [];
          const hasLoadedStory = parsedStanzas.length > 0;
          const displayParagraphs = hasLoadedStory
            ? parsedStanzas
            : (project.storySection.paragraphs ?? []);

          return (
            <section
              data-testid={`${project.id}-story-text`}
              className="mt-6 border-t border-[rgba(197,155,83,0.22)] pt-5"
            >
              <div className="rounded-sm border border-[#b89d72]/60 px-5 py-5 text-[#22170f] shadow-[inset_0_0_32px_rgba(92,62,28,0.2),0_12px_28px_rgba(0,0,0,0.38)] sm:px-7 sm:py-6"
                style={{
                  background:
                    'linear-gradient(180deg, #f3e9d2 0%, #eadbbf 65%, #e1cea9 100%)',
                }}
              >
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#755329]">
                  {project.storySection.label}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#1e140c]">
                  {project.storySection.title}
                </h3>
                <div className="my-3.5 h-px w-16 bg-[#8c6734]/45" aria-hidden="true" />

                {displayParagraphs.length > 0 ? (
                  <div className="max-w-[65ch] space-y-3.5 font-body text-[15px] leading-[1.72] text-[#281b12]">
                    {displayParagraphs.map((para, pIdx) => {
                      const lines = para.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
                      if (lines.length > 1) {
                        return (
                          <div
                            key={pIdx}
                            className="border-t border-[#8c6734]/30 pt-3 font-body text-[14.5px] leading-relaxed text-[#352418]"
                          >
                            {lines.map((line, lIdx) => (
                              <p key={lIdx}>{line}</p>
                            ))}
                          </div>
                        );
                      }
                      return <p key={pIdx}>{para}</p>;
                    })}
                    {!hasLoadedStory && project.storySection.signoff && project.storySection.signoff.length > 0 && (
                      <div className="border-t border-[#8c6734]/30 pt-3 font-body text-[14.5px] leading-relaxed text-[#352418]">
                        {project.storySection.signoff.map((line, lIdx) => (
                          <p key={lIdx}>{line}</p>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="font-body text-sm leading-relaxed text-[#4b3523]">
                    {project.storySection.placeholderNote}
                  </p>
                )}
              </div>
            </section>
          );
        })()}
      </div>

      {/* Pinned Footer Action Bar */}
      <div className="relative flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[rgba(197,155,83,0.22)] pt-4">
        <div className="flex flex-wrap items-center gap-2">
          {project.codeUrl && (
            <a
              href={project.codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={
                project.id === 'pong-cabinet'
                  ? 'pong-see-code-link'
                  : `${project.id}-see-code-link`
              }
              className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#c59b53] bg-[#c59b53] px-4 py-2 font-body text-sm font-semibold text-[#120e0b] transition-colors hover:bg-[#d8b168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9dec9]"
            >
              <span>See Code</span>
              <span aria-hidden="true" className="font-mono text-xs">
                ↗
              </span>
            </a>
          )}

          {project.externalLinks?.map((link, linkIdx) =>
            link.url ? (
              <a
                key={linkIdx}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`${project.id}-external-link-${linkIdx}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#c59b53]/75 bg-[#c59b53]/15 px-3.5 py-2 font-body text-sm font-medium text-[#f3dfb6] transition-colors hover:border-[#c59b53] hover:bg-[#c59b53] hover:text-[#120e0b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9dec9]"
              >
                <span>{link.label}</span>
                <span aria-hidden="true" className="font-mono text-xs">
                  ↗
                </span>
              </a>
            ) : (
              <span
                key={linkIdx}
                aria-disabled="true"
                title="Drive link pending URL"
                data-testid={`${project.id}-external-link-${linkIdx}`}
                className="inline-flex min-h-[40px] cursor-not-allowed items-center gap-1.5 rounded-sm border border-[rgba(197,155,83,0.28)] bg-[#17120e] px-3.5 py-2 font-body text-sm text-[#a8967c]/75"
              >
                <span>{link.label}</span>
                <span aria-hidden="true" className="font-mono text-xs">
                  ↗
                </span>
              </span>
            )
          )}
        </div>

        {project.vaultClue && (
          <div className="pointer-events-auto absolute top-[calc(50%+8px)] left-1/2 -translate-x-1/2 -translate-y-1/2">
            <VaultClueHitzone
              projectId={project.id}
              clue={project.vaultClue}
            />
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[40px] items-center rounded-sm border border-[rgba(197,155,83,0.4)] bg-[#120e0b] px-4 py-2 font-body text-sm text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
        >
          Close Folio
        </button>
      </div>
    </div>
  );
}
