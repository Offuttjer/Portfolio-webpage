import { useEffect, useState } from 'react';
import type { ProjectPlaceholderSlot } from '../data/manorData';
import {
  parseFolioMarkdown,
  type MarkdownInlineToken,
} from '../utils/folioMarkdown';
import { isValidPlainTextAsset } from '../utils/safeLock';

interface MarkdownFolioViewProps {
  project: ProjectPlaceholderSlot;
  onClose: () => void;
}

function InlineTokens({ tokens }: { tokens: MarkdownInlineToken[] }) {
  return (
    <>
      {tokens.map((token, idx) => {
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

export function MarkdownFolioView({ project, onClose }: MarkdownFolioViewProps) {
  const [markdown, setMarkdown] = useState<string>(project.markdownFallback ?? '');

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

  const blocks = parseFolioMarkdown(markdown);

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
        {blocks.map((block, index) => {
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
        })}
      </div>

      {/* Pinned Footer Action Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[rgba(197,155,83,0.22)] pt-4">
        {project.codeUrl ? (
          <a
            href={project.codeUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="pong-see-code-link"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#c59b53] bg-[#c59b53] px-4 py-2 font-body text-sm font-semibold text-[#120e0b] transition-colors hover:bg-[#d8b168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9dec9]"
          >
            <span>See Code</span>
            <span aria-hidden="true" className="font-mono text-xs">
              ↗
            </span>
          </a>
        ) : (
          <span />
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
