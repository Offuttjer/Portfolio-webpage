import { ASSET_MANIFEST } from '../config/assetManifest';
import {
  ROOM_CONFIGS,
  SPEEDRUN_COLUMNS,
  type ProjectPlaceholderSlot,
} from '../data/manorData';
import type { RoomRouteId } from '../utils/router';
import { PortraitFrame } from './PortraitFrame';

interface SpeedrunViewProps {
  lastVisitedRoom: RoomRouteId;
  onReturnToManor: () => void;
  onOpenProject: (project: ProjectPlaceholderSlot) => void;
  onOpenFoyerSlot: (slotId: 'bio-resume-folio' | 'github-contact') => void;
}

export function SpeedrunView({
  lastVisitedRoom,
  onReturnToManor,
  onOpenProject,
  onOpenFoyerSlot,
}: SpeedrunViewProps) {
  const returnRoom = ROOM_CONFIGS[lastVisitedRoom];

  return (
    <main className="room-crossfade min-h-[calc(100vh-4rem)] w-full bg-[#120e0b] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="mx-auto max-w-[1280px] space-y-10">
        {/* Header Card */}
        <section
          aria-labelledby="speedrun-heading"
          className="folio-surface rounded-sm p-6 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[200px_1fr] lg:gap-8">
            {/* Portrait */}
            <PortraitFrame
              src={ASSET_MANIFEST.media.realPortrait}
              alt="Jeremy Offutt"
              className="w-full max-w-[200px] lg:max-w-none"
            />

            {/* Bio & Primary Studio Actions */}
            <div className="flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs tracking-wide text-[#c59b53]">
                  ⚡ Recruiter Speedrun Mode · 60-Second Studio Briefing
                </p>
                <h1
                  id="speedrun-heading"
                  className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#e9dec9] sm:text-4xl"
                >
                  Jeremy Offutt
                </h1>

                {/* Core Discipline Metadata (Clean unboxed text with typographic separators) */}
                <p className="mt-2.5 font-mono text-xs leading-relaxed text-[#a8967c]">
                  <span>Computer Science (4.0 GPA)</span>
                  <span aria-hidden="true" className="mx-2 text-[#c59b53]">
                    ·
                  </span>
                  <span>Interactive Systems, Game &amp; XR Design</span>
                  <span aria-hidden="true" className="mx-2 text-[#c59b53]">
                    ·
                  </span>
                  <span>Immersive Theater &amp; Writing</span>
                </p>

                <p className="mt-4 max-w-3xl font-body text-base leading-relaxed text-[#e9dec9]/90 sm:text-[17px]">
                  I build interactive worlds, systems, and live experiences at the
                  crossroads of computer science, game and XR design, stagecraft, and
                  narrative storytelling. Pursuing a B.S. in Computer Science at Arizona
                  State University (4.0 GPA), my background spans C, C++, Java, Python,
                  Scheme, and Unity alongside stage management, 360-degree immersive
                  theater (Forgetful Little Seedlings at ASU&apos;s MIX Center), tabletop RPG
                  design (Dragons and Dice Rolls), and short fiction/nonfiction writing.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[rgba(197,155,83,0.2)] pt-5">
                {ASSET_MANIFEST.media.resumePdf ? (
                  <a
                    href={ASSET_MANIFEST.media.resumePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    download="Jeremy_Offutt_Resume.pdf"
                    data-testid="speedrun-resume-link"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[#c59b53] bg-[#c59b53] px-4 py-2 font-body text-sm font-semibold text-[#120e0b] transition-colors hover:bg-[#d6ad63]"
                  >
                    <span aria-hidden="true">📄</span>
                    <span>Download / View Resume (PDF)</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenFoyerSlot('bio-resume-folio')}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[#c59b53] bg-[#c59b53] px-4 py-2 font-body text-sm font-semibold text-[#120e0b] transition-colors hover:bg-[#d6ad63] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9dec9]"
                  >
                    Open Bio &amp; Resume Folio
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenFoyerSlot('github-contact')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[rgba(197,155,83,0.45)] bg-[#120e0b] px-4 py-2 font-body text-sm font-medium text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
                >
                  GitHub &amp; Contact
                </button>

                <button
                  type="button"
                  onClick={onReturnToManor}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[rgba(92,141,137,0.45)] bg-[#120e0b] px-4 py-2 font-body text-sm font-medium text-[#5c8d89] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
                >
                  <span aria-hidden="true">🏰</span>
                  <span>Return to Manor ({returnRoom.navLabel})</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Column Project Grid */}
        <section aria-label="Portfolio project directory">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(197,155,83,0.22)] pb-3">
            <h2 className="font-display text-2xl font-semibold text-[#e9dec9]">
              Project Directory by Discipline
            </h2>
            <p className="font-mono text-xs text-[#a8967c]">
              13 Portfolio Projects · Click any card to inspect its Manor folio
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {SPEEDRUN_COLUMNS.map((column) => (
              <div key={column.id} className="space-y-4">
                <div className="border-b border-[rgba(197,155,83,0.25)] pb-2">
                  <h3 className="font-display text-xl font-semibold text-[#c59b53]">
                    {column.title}
                  </h3>
                  <p className="font-mono text-[11px] text-[#a8967c]">
                    {column.wingLabel}
                  </p>
                </div>

                <div className="space-y-3">
                  {column.projects.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => onOpenProject(project)}
                      className="group flex w-full flex-col rounded-sm border border-[rgba(197,155,83,0.26)] bg-[#1c1511] p-4 text-left transition-colors duration-150 hover:border-[#c59b53] hover:bg-[#221a15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
                    >
                      <span className="font-display text-lg font-semibold leading-snug text-[#e9dec9] transition-colors group-hover:text-[#e08a42]">
                        {project.title}
                      </span>
                      <span className="mt-1 font-mono text-[11px] text-[#c59b53]/90">
                        {project.placeholderTag}
                      </span>
                      <span className="mt-2 font-body text-sm leading-relaxed text-[#a8967c]">
                        {project.summary}
                      </span>
                      <span className="mt-3 font-mono text-[11px] text-[#5c8d89] group-hover:text-[#e9dec9]">
                        Open in {ROOM_CONFIGS[project.room].roomTitle} →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
