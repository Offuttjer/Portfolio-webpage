import { useEffect } from 'react';
import { ASSET_MANIFEST } from '../config/assetManifest';
import type { ProjectPlaceholderSlot } from '../data/manorData';

interface ProjectFolioModalProps {
  project: ProjectPlaceholderSlot | null;
  onClose: () => void;
}

export function ProjectFolioModal({ project, onClose }: ProjectFolioModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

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
        className="folio-surface relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-sm p-6 sm:p-8"
      >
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

        {project.id === 'bio-resume-folio' && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-[160px_1fr]">
            <div className="flex aspect-[3/4] flex-col items-center justify-center rounded-sm border border-dashed border-[rgba(197,155,83,0.4)] bg-[#120e0b] p-3 text-center">
              {ASSET_MANIFEST.media.realPortrait ? (
                <img
                  src={ASSET_MANIFEST.media.realPortrait}
                  alt="Jeremy Offutt portrait"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-mono text-[11px] text-[#c59b53]">
                  [IMAGE PLACEHOLDER: jeremy_real_photo.webp]
                </span>
              )}
            </div>
            <div className="flex flex-col justify-between rounded-sm border border-[rgba(197,155,83,0.2)] bg-[#120e0b]/70 p-4">
              <p className="font-body text-sm leading-relaxed text-[#a8967c]">
                Reserved for Jeremy Offutt&apos;s narrative studio biography covering
                Computer Science, Game Design (board, video, XR), Immersive Theater,
                and Fiction &amp; Nonfiction Writing.
              </p>
              <div className="mt-4 space-y-3">
                {ASSET_MANIFEST.media.resumePdf ? (
                  <a
                    href={ASSET_MANIFEST.media.resumePdf}
                    download="Jeremy_Offutt_Resume.pdf"
                    className="inline-flex items-center gap-2 rounded-sm border border-[#c59b53] bg-[#c59b53] px-4 py-2 font-body text-sm font-semibold text-[#120e0b]"
                  >
                    Download Jeremy_Offutt_Resume.pdf
                  </a>
                ) : (
                  <p className="font-mono text-xs text-[#5c8d89]">
                    [FILE PLACEHOLDER: Jeremy_Offutt_Resume.pdf]
                  </p>
                )}

                <div className="border-t border-[rgba(197,155,83,0.18)] pt-3">
                  <p className="font-mono text-[11px] text-[#c59b53]">
                    GitHub &amp; Studio Contact Slots
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#a8967c]">
                    [LINK: GitHub] · [LINK: LinkedIn] · [ACTION: Direct Email]
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {project.id === 'hand-bound-cookbook' && (
          <div className="mt-6 flex min-h-[140px] flex-col items-center justify-center rounded-sm border border-dashed border-[rgba(197,155,83,0.4)] bg-[#120e0b] p-5 text-center">
            {ASSET_MANIFEST.media.cookbookPhoto ? (
              <img
                src={ASSET_MANIFEST.media.cookbookPhoto}
                alt="Hand-bound prison cookbook photography"
                referrerPolicy="no-referrer"
                className="max-h-56 w-auto rounded-sm object-cover"
              />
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

        {project.id === 'immersive-theater-pixera' && (
          <div className="mt-6 flex min-h-[150px] flex-col items-center justify-center rounded-sm border border-dashed border-[rgba(92,141,137,0.45)] bg-[#120e0b] p-5 text-center">
            <p className="font-mono text-xs text-[#5c8d89]">
              [VIDEO EMBED PLACEHOLDER: ASSET_MANIFEST.media.theaterVideoEmbedUrl]
            </p>
            <p className="mt-1.5 font-body text-sm text-[#a8967c]">
              YouTube/Vimeo recording container + spatial cue &amp; Pixera systems diagram slot.
            </p>
          </div>
        )}

        {project.kind === 'safe-stub' && (
          <div className="mt-6 rounded-sm border border-dashed border-[rgba(197,155,83,0.4)] bg-[#120e0b] p-5">
            <p className="font-mono text-xs text-[#c59b53]">
              🗝️ Hidden Safe Stub · Clues Discovered: 0/3
            </p>
            <p className="mt-2 font-body text-sm text-[#a8967c]">
              Phase 1 Guardrail: Safe combination logic, clue triggers, and vault reward
              content are intentionally stubbed for a dedicated future sprint.
            </p>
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
      </div>
    </div>
  );
}
