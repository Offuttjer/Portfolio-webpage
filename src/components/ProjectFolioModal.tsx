import { useEffect, useState } from 'react';
import { ASSET_MANIFEST } from '../config/assetManifest';
import type { ProjectPlaceholderSlot } from '../data/manorData';
import type { LightboxImageItem } from '../utils/lightbox';
import { isValidPlainTextAsset } from '../utils/safeLock';
import { EnigmaRotorMachine } from './EnigmaRotorMachine';
import { HiddenSafeVault } from './HiddenSafeVault';
import { ImageLightbox } from './ImageLightbox';
import { MarkdownFolioView } from './MarkdownFolioView';
import { PortraitFrame } from './PortraitFrame';

interface ProjectFolioModalProps {
  project: ProjectPlaceholderSlot | null;
  onClose: () => void;
  hasCollectedLibraryClue?: boolean;
}

function EngravedPlaqueView({
  project,
  onClose,
}: {
  project: ProjectPlaceholderSlot;
  onClose: () => void;
}) {
  const [inscription, setInscription] = useState<string>(project.plaqueText ?? '');

  useEffect(() => {
    setInscription(project.plaqueText ?? '');
    if (!project.plaqueTextAssetUrl) return;
    let active = true;
    fetch(project.plaqueTextAssetUrl)
      .then((res) => (res.ok ? res.text() : null))
      .then((text) => {
        if (!active || !text) return;
        const trimmed = text.trim();
        if (trimmed.length > 0) {
          setInscription(trimmed);
        }
      })
      .catch(() => {
        // Keep bundled fallback inscription if fetch is unavailable
      });
    return () => {
      active = false;
    };
  }, [project.plaqueText, project.plaqueTextAssetUrl]);

  const lines = inscription
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div data-testid="plaque-modal" className="relative">
      {/* Beveled Antiqued Gold Brass Plaque */}
      <div
        className="relative overflow-hidden rounded-sm border-2 border-[#d4aa5a] px-6 py-7 shadow-[inset_0_0_40px_rgba(24,14,6,0.65),0_20px_48px_rgba(0,0,0,0.75)] sm:px-10 sm:py-9"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 25%, #3d2c17 0%, #261a0e 58%, #181009 100%)',
        }}
      >
        {/* Four engraved corner brass rivets */}
        <span
          aria-hidden="true"
          className="absolute top-3 left-3 h-2.5 w-2.5 rounded-full border border-[#5c3e16] bg-gradient-to-br from-[#f2d282] to-[#8a6021]"
        />
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full border border-[#5c3e16] bg-gradient-to-br from-[#f2d282] to-[#8a6021]"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-3 h-2.5 w-2.5 rounded-full border border-[#5c3e16] bg-gradient-to-br from-[#f2d282] to-[#8a6021]"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 h-2.5 w-2.5 rounded-full border border-[#5c3e16] bg-gradient-to-br from-[#f2d282] to-[#8a6021]"
        />

        {/* Inner etched hairline frame */}
        <div className="rounded-xs border border-[#c59b53]/45 px-5 py-6 text-center sm:px-8 sm:py-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#c59b53]">
            {project.placeholderTag}
          </p>
          <h2
            id="folio-modal-title"
            className="mt-1.5 font-display text-xl font-semibold tracking-wide text-[#e9dec9] sm:text-2xl"
          >
            {project.title}
          </h2>

          <div
            aria-hidden="true"
            className="mx-auto my-4 h-px w-24 bg-gradient-to-r from-transparent via-[#c59b53]/70 to-transparent"
          />

          <blockquote
            data-testid="plaque-inscription"
            className="space-y-2.5 font-display text-2xl leading-relaxed font-medium italic text-[#f3dfb6] sm:text-[1.7rem]"
          >
            {lines.map((line, index) => (
              <p key={index}>{line}</p>
            ))}
          </blockquote>

          <div
            aria-hidden="true"
            className="mx-auto mt-5 h-px w-24 bg-gradient-to-r from-transparent via-[#c59b53]/70 to-transparent"
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="font-mono text-[11px] text-[#a8967c]">
          {project.subtitle}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[38px] items-center rounded-sm border border-[rgba(197,155,83,0.42)] bg-[#120e0b] px-4 py-1.5 font-body text-sm text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
        >
          Close
        </button>
      </div>
    </div>
  );
}

function ClueScrapView({
  project,
  onClose,
}: {
  project: ProjectPlaceholderSlot;
  onClose: () => void;
}) {
  const [codedText, setCodedText] = useState<string>(project.scrapText ?? '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCodedText(project.scrapText ?? '');
    if (!project.scrapTextAssetUrl) return;
    let active = true;
    fetch(project.scrapTextAssetUrl)
      .then(async (res) => {
        if (!res.ok) return null;
        const contentType = res.headers.get('content-type');
        const text = await res.text();
        return isValidPlainTextAsset(text, contentType) ? text.trim() : null;
      })
      .then((validText) => {
        if (active && validText) {
          setCodedText(validText);
        }
      })
      .catch(() => {
        // Keep bundled coded clue fallback when asset file is unavailable
      });
    return () => {
      active = false;
    };
  }, [project.scrapText, project.scrapTextAssetUrl]);

  const handleCopy = () => {
    if (!codedText || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(codedText)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {
        // Ignore clipboard denial in restricted iframe contexts
      });
  };

  const stanzas = codedText
    .split(/\r?\n\s*\r?\n/)
    .map((stanza) =>
      stanza
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    )
    .filter((stanza) => stanza.length > 0);

  return (
    <div data-testid="clue-scrap-modal" className="relative">
      {/* Hand-Torn Aged Parchment Paper Scrap */}
      <div className="relative mx-auto -rotate-[0.6deg] drop-shadow-[0_22px_34px_rgba(0,0,0,0.72)]">
        {/* Jagged Torn Top Edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 18"
          preserveAspectRatio="none"
          className="block h-[14px] w-full"
        >
          <path
            d="M0,18 L0,11 L24,6 L49,12 L78,5 L108,10 L142,4 L173,11 L208,6 L246,12 L281,4 L318,10 L355,5 L392,13 L428,6 L464,11 L501,5 L536,12 L569,7 L600,11 L600,18 Z"
            fill="#e4d4b3"
          />
        </svg>

        {/* Parchment Paper Body */}
        <div
          className="relative overflow-hidden border-x border-[#b89d72]/70 px-6 py-6 sm:px-9 sm:py-7"
          style={{
            background:
              'radial-gradient(ellipse 92% 85% at 50% 45%, #efe3c6 0%, #e1cfa9 62%, #ccb487 100%)',
          }}
        >
          {/* Subtle Aged Edge Burn & Fold Crease */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 38px rgba(92, 62, 28, 0.34)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#7a5c34]/30 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#7a5c34]/18 to-transparent"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-3 border-b border-[#7a5c34]/30 pb-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6d4f2a]">
                {project.placeholderTag}
              </p>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7a5c34]/80">
                Wing IV · Cipher Note
              </span>
            </div>

            <h2 id="folio-modal-title" className="sr-only">
              {project.title}
            </h2>

            <div
              data-testid="clue-scrap-text"
              className="mt-5 space-y-5 font-mono text-[12.5px] leading-relaxed tracking-[0.01em] text-[#2c1e12] sm:text-[13.5px]"
            >
              {stanzas.map((stanza, stanzaIdx) => (
                <div key={stanzaIdx} className="space-y-1.5">
                  {stanza.map((line, lineIdx) => (
                    <p key={lineIdx}>{line}</p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Jagged Torn Bottom Edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 18"
          preserveAspectRatio="none"
          className="block h-[14px] w-full"
        >
          <path
            d="M0,0 L600,0 L600,8 L572,13 L538,7 L504,14 L468,6 L432,12 L396,8 L361,15 L322,7 L286,13 L250,6 L212,12 L176,7 L140,14 L103,6 L68,12 L34,7 L0,12 Z"
            fill="#cfb88c"
          />
        </svg>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] text-[#a8967c]">
          {project.subtitle}
        </p>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[38px] items-center rounded-sm border border-[rgba(197,155,83,0.34)] bg-[#19130f] px-3.5 py-1.5 font-mono text-xs text-[#d6c5a7] transition-colors hover:border-[#c59b53] hover:text-[#f2dfb8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            {copied ? 'Copied' : 'Copy Cipher'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[38px] items-center rounded-sm border border-[rgba(197,155,83,0.42)] bg-[#120e0b] px-4 py-1.5 font-body text-sm text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

const STUDIO_LINKS = {
  github: 'https://github.com/Offuttjer',
  linkedin: 'https://www.linkedin.com/in/jeremy-offutt-962650338',
  email: 'offuttjeremya@gmail.com',
} as const;

function BioResumeFolioView({
  project,
  onClose,
}: {
  project: ProjectPlaceholderSlot;
  onClose: () => void;
}) {
  const [emailCopied, setEmailCopied] = useState(false);

  const handleCopyEmail = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(STUDIO_LINKS.email)
      .then(() => {
        setEmailCopied(true);
        window.setTimeout(() => setEmailCopied(false), 1800);
      })
      .catch(() => {
        // Ignore clipboard denial in restricted iframe contexts
      });
  };

  return (
    <div data-testid="bio-resume-folio-modal" className="relative">
      {/* Finished Folio Header */}
      <div className="flex items-start justify-between gap-4 border-b border-[rgba(197,155,83,0.24)] pb-4">
        <div>
          <h2
            id="folio-modal-title"
            className="font-display text-2xl font-semibold tracking-tight text-[#e9dec9] sm:text-3xl"
          >
            {project.title}
          </h2>
          <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#c59b53]">
            {project.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${project.title}`}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#120e0b] font-mono text-sm text-[#a8967c] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
        >
          ✕
        </button>
      </div>

      {/* Portrait & Editorial Bio */}
      <div className="mt-6 grid grid-cols-1 items-start gap-6 sm:grid-cols-[200px_1fr]">
        <PortraitFrame
          src={ASSET_MANIFEST.media.realPortrait}
          alt="Jeremy Offutt"
          className="mx-auto w-full max-w-[200px] sm:mx-0"
        />

        <div className="flex flex-col justify-between space-y-5">
          <p className="font-body text-[15.5px] leading-relaxed text-[#e9dec9]/92">
            {project.summary}
          </p>

          {/* Primary Resume Action */}
          {ASSET_MANIFEST.media.resumePdf && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={ASSET_MANIFEST.media.resumePdf}
                target="_blank"
                rel="noopener noreferrer"
                download="Jeremy_Offutt_Resume.pdf"
                data-testid="folio-resume-link"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[#c59b53] bg-[#c59b53] px-5 py-2 font-body text-sm font-semibold text-[#120e0b] transition-colors hover:bg-[#d8b168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9dec9]"
              >
                <span aria-hidden="true">📄</span>
                <span>Download / View Resume (PDF)</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Direct Contact & Studio Links */}
      <div className="mt-6 border-t border-[rgba(197,155,83,0.2)] pt-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#a8967c]">
          Connect &amp; Contact
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <a
            href={STUDIO_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="folio-github-link"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[rgba(197,155,83,0.38)] bg-[#140f0c] px-4 py-2 font-body text-sm font-medium text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            <span>GitHub</span>
            <span aria-hidden="true" className="font-mono text-xs text-[#c59b53]">
              ↗
            </span>
          </a>

          <a
            href={STUDIO_LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="folio-linkedin-link"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[rgba(197,155,83,0.38)] bg-[#140f0c] px-4 py-2 font-body text-sm font-medium text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            <span>LinkedIn</span>
            <span aria-hidden="true" className="font-mono text-xs text-[#c59b53]">
              ↗
            </span>
          </a>

          <a
            href={`mailto:${STUDIO_LINKS.email}`}
            data-testid="folio-email-link"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[rgba(197,155,83,0.38)] bg-[#140f0c] px-4 py-2 font-body text-sm font-medium text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            <span>{STUDIO_LINKS.email}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            data-testid="folio-copy-email-btn"
            className="inline-flex min-h-[40px] items-center rounded-sm border border-[rgba(92,141,137,0.45)] bg-[#140f0c] px-3.5 py-2 font-mono text-xs text-[#8dbab5] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            {emailCopied ? 'Copied Email' : 'Copy Email'}
          </button>
        </div>

        <div className="mt-5 flex justify-end border-t border-[rgba(197,155,83,0.16)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center rounded-sm border border-[rgba(197,155,83,0.4)] bg-[#120e0b] px-4 py-2 font-body text-sm text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            Close Folio
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProjectFolioModal({
  project,
  onClose,
  hasCollectedLibraryClue = false,
}: ProjectFolioModalProps) {
  const [lightbox, setLightbox] = useState<{
    items: readonly LightboxImageItem[];
    initialIndex: number;
  } | null>(null);

  useEffect(() => {
    setLightbox(null);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && lightbox === null) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, lightbox, onClose]);

  if (!project) return null;

  const isHiddenSafe = project.kind === 'safe-stub';
  const isPlaque = project.kind === 'plaque';
  const isClueScrap = project.kind === 'clue-scrap';
  const isBioFolio = project.kind === 'bio-folio';
  const isMarkdownFolio = Boolean(
    project.markdownAssetUrl || project.markdownFallback
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0705]/80 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="folio-modal-title"
        className={`relative w-full rounded-sm ${
          isMarkdownFolio
            ? 'folio-surface flex max-h-[88vh] max-w-3xl flex-col overflow-hidden p-5 sm:p-7'
            : `max-h-[92vh] overflow-y-auto ${
                isClueScrap
                  ? 'max-w-2xl border border-[rgba(197,155,83,0.22)] bg-[#140f0c]/95 p-5 shadow-[0_28px_72px_rgba(0,0,0,0.85)] sm:p-6'
                  : `folio-surface p-5 sm:p-7 ${
                      isHiddenSafe
                        ? 'max-w-4xl'
                        : isPlaque
                          ? 'max-w-xl'
                          : isBioFolio
                            ? 'max-w-3xl'
                            : 'max-w-2xl'
                    }`
              }`
        }`}
      >
        {isHiddenSafe ? (
          <HiddenSafeVault onClose={onClose} />
        ) : isPlaque ? (
          <EngravedPlaqueView project={project} onClose={onClose} />
        ) : isClueScrap ? (
          <ClueScrapView project={project} onClose={onClose} />
        ) : isBioFolio ? (
          <BioResumeFolioView project={project} onClose={onClose} />
        ) : isMarkdownFolio ? (
          <MarkdownFolioView
            project={project}
            onClose={onClose}
            onOpenLightbox={(items, initialIndex) =>
              setLightbox({ items, initialIndex })
            }
            topSlot={
              project.id === 'enigma-simulator' ? (
                <EnigmaRotorMachine hasCollectedClue={hasCollectedLibraryClue} />
              ) : undefined
            }
          />
        ) : (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(197,155,83,0.22)] pb-4">
          <div>
            <p className="font-mono text-xs text-[#c59b53]">
              {project.placeholderTag}
            </p>
            <h2
              id="folio-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#e9dec9] sm:text-3xl"
            >
              {project.title}
            </h2>
            <p className="mt-1 font-body text-sm text-[#a8967c]">
              {project.subtitle}
            </p>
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

        {/* Summary */}
        <p className="mt-5 font-body text-base leading-relaxed text-[#e9dec9]/90">
          {project.summary}
        </p>

        {/* Specialized Phase 1 Placeholder Containers */}
        {project.embedSlotId === 'pong-embed-slot' && (
          <div className="mt-6">
            <p className="mb-2 font-mono text-xs text-[#a8967c]">
              Isolated Embed Container · #pong-embed-slot
            </p>
            <div
              id="pong-embed-slot"
              data-testid="pong-embed-slot"
              className="blueprint-grid flex min-h-[180px] flex-col items-center justify-center rounded-sm border border-dashed border-[rgba(197,155,83,0.45)] bg-[#120e0b] p-6 text-center"
            >
              {ASSET_MANIFEST.builds.pongEmbedUrl ? (
                <iframe
                  title="Jeremy Offutt Pong Build"
                  src={ASSET_MANIFEST.builds.pongEmbedUrl}
                  className="h-64 w-full border-0"
                />
              ) : (
                <>
                  <p className="font-mono text-xs text-[#c59b53]">
                    [EMBED CONTAINER RESERVED: #pong-embed-slot]
                  </p>
                  <p className="mt-2 max-w-md font-body text-sm text-[#a8967c]">
                    Awaiting Jeremy&apos;s own Pong build via{' '}
                    <code className="font-mono text-xs text-[#e9dec9]">
                      ASSET_MANIFEST.builds.pongEmbedUrl
                    </code>
                    . Pong is intentionally not coded in Phase 1.
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {project.id === 'hand-bound-cookbook' && (
          <div className="mt-6 flex min-h-[140px] flex-col items-center justify-center rounded-sm border border-dashed border-[rgba(197,155,83,0.4)] bg-[#120e0b] p-5 text-center">
            {ASSET_MANIFEST.media.cookbookPhoto ? (
              <button
                type="button"
                onClick={() =>
                  setLightbox({
                    items: [
                      {
                        src: ASSET_MANIFEST.media.cookbookPhoto!,
                        alt: 'Hand-bound prison cookbook photography',
                        caption: project.title,
                      },
                    ],
                    initialIndex: 0,
                  })
                }
                aria-label="Zoom hand-bound prison cookbook photo"
                className="cursor-zoom-in rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
              >
                <img
                  src={ASSET_MANIFEST.media.cookbookPhoto}
                  alt="Hand-bound prison cookbook photography"
                  referrerPolicy="no-referrer"
                  className="max-h-56 w-auto rounded-sm object-cover"
                />
              </button>
            ) : (
              <>
                <p className="font-mono text-xs text-[#c59b53]">
                  [IMAGE PLACEHOLDER: cookbook_photo.webp]
                </p>
                <p className="mt-1.5 font-body text-sm text-[#a8967c]">
                  Physical binding photography and story of hand-binding and selling 25 copies.
                </p>
              </>
            )}
          </div>
        )}

        {/* Planned Phase 2+ Elements */}
        <div className="mt-6 border-t border-[rgba(197,155,83,0.2)] pt-5">
          <h3 className="font-display text-lg font-semibold text-[#e9dec9]">
            Reserved Folio Contents
          </h3>
          <ul className="mt-2.5 space-y-2">
            {project.plannedElements.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 font-body text-sm text-[#a8967c]"
              >
                <span aria-hidden="true" className="mt-0.5 text-[#c59b53]">
                  ·
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(197,155,83,0.16)] pt-4">
            <p className="min-w-0 flex-1 font-mono text-[11px] leading-relaxed text-[#a8967c]">
              Expected assets: {project.expectedAssets.join(' · ')}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] shrink-0 items-center rounded-sm border border-[rgba(197,155,83,0.4)] bg-[#120e0b] px-4 py-2 font-body text-sm text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
            >
              Close Folio
            </button>
          </div>
        </div>
          </>
        )}
      </div>

      {lightbox && (
        <ImageLightbox
          items={lightbox.items}
          initialIndex={lightbox.initialIndex}
          projectTitle={project.title}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
