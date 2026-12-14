import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import type { DoorwayLink, ProjectPlaceholderSlot, RoomConfig } from '../data/manorData';
import {
  advanceSecretClickSequence,
  clampTooltipPosition,
  computeTargetParallax,
  DEFAULT_PARALLAX_CONFIG,
  generateMoonlightDustMotes,
  stepDampedParallax,
  type ParallaxVector,
  type SecretClickState,
} from '../utils/diorama';
import { formatHashRoute, type RoomRouteId } from '../utils/router';

interface DioramaStageProps {
  room: RoomConfig;
  midgroundSrc: string;
  foregroundSrc: string | null;
  isModalOpen?: boolean;
  onSelectHotspot: (hotspot: ProjectPlaceholderSlot) => void;
  onNavigateRoom: (roomId: RoomRouteId) => void;
}

interface HoveredLabelState {
  text: string;
  subtext: string;
  kind: 'inspect' | 'enter';
  x: number;
  y: number;
}

export function DioramaStage({
  room,
  midgroundSrc,
  foregroundSrc,
  isModalOpen = false,
  onSelectHotspot,
  onNavigateRoom,
}: DioramaStageProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);
  const motesRef = useRef<HTMLDivElement | null>(null);

  const targetParallaxRef = useRef<ParallaxVector>({ x: 0, y: 0 });
  const currentParallaxRef = useRef<ParallaxVector>({ x: 0, y: 0 });
  const isModalOpenRef = useRef<boolean>(isModalOpen);
  const secretClicksRef = useRef<Record<string, SecretClickState>>({});
  const rafIdRef = useRef<number | null>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [floatingLabel, setFloatingLabel] = useState<HoveredLabelState | null>(null);
  const [titleVisible, setTitleVisible] = useState(false);
  const [debugHitboxes, setDebugHitboxes] = useState(false);

  const dustMotes = useMemo(() => generateMoonlightDustMotes(28), []);

  // Freeze parallax immediately when a modal opens and clear hover overlays
  useEffect(() => {
    isModalOpenRef.current = isModalOpen;
    if (isModalOpen) {
      targetParallaxRef.current = { ...currentParallaxRef.current };
      setHoveredId(null);
      setFloatingLabel(null);
    }
  }, [isModalOpen]);

  // Game area banner: fade in on room entry, gently fade out after 3 seconds
  useEffect(() => {
    setTitleVisible(false);
    const fadeInTimer = window.setTimeout(() => {
      setTitleVisible(true);
    }, 60);
    const fadeOutTimer = window.setTimeout(() => {
      setTitleVisible(false);
    }, 3060);

    return () => {
      window.clearTimeout(fadeInTimer);
      window.clearTimeout(fadeOutTimer);
    };
  }, [room.id]);

  // Keyboard shortcut: press H to toggle hitbox alignment debug overlay
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isModalOpenRef.current) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key.toLowerCase() === 'h') {
        setDebugHitboxes((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Subtle damped 2.5D mouse parallax (runs without React re-renders; freezes when modal open)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const baseScale = DEFAULT_PARALLAX_CONFIG.scale;

    if (reducedMotion) {
      if (planeRef.current) {
        planeRef.current.style.transform = `translate3d(0%, 0%, 0) scale(${baseScale})`;
      }
      return;
    }

    let running = true;
    const tick = () => {
      if (!running) return;
      if (!isModalOpenRef.current) {
        const next = stepDampedParallax(
          currentParallaxRef.current,
          targetParallaxRef.current,
          DEFAULT_PARALLAX_CONFIG.damping,
          false
        );
        currentParallaxRef.current = next;

        if (planeRef.current) {
          planeRef.current.style.transform = `translate3d(${next.x.toFixed(3)}%, ${next.y.toFixed(3)}%, 0) scale(${baseScale})`;
        }
        if (motesRef.current) {
          // Slightly stronger foreground parallax on floating moonlight dust motes
          const moteX = next.x * 1.45;
          const moteY = next.y * 1.45;
          motesRef.current.style.transform = `translate3d(${moteX.toFixed(3)}%, ${moteY.toFixed(3)}%, 0)`;
        }
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
    return () => {
      running = false;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [room.id]);

  const updateCursorPosition = (
    clientX: number,
    clientY: number,
    labelUpdate?: { text: string; subtext: string; kind: 'inspect' | 'enter' }
  ) => {
    if (isModalOpenRef.current) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    const normX = (relX / rect.width) * 2 - 1;
    const normY = (relY / rect.height) * 2 - 1;

    targetParallaxRef.current = computeTargetParallax(
      normX,
      normY,
      DEFAULT_PARALLAX_CONFIG
    );

    if (labelUpdate) {
      const clamped = clampTooltipPosition(relX, relY, rect.width, rect.height);
      setFloatingLabel({
        ...labelUpdate,
        x: clamped.x,
        y: clamped.y,
      });
    } else if (floatingLabel) {
      const clamped = clampTooltipPosition(relX, relY, rect.width, rect.height);
      setFloatingLabel((prev) =>
        prev ? { ...prev, x: clamped.x, y: clamped.y } : null
      );
    }
  };

  const handleStageMouseMove = (event: MouseEvent<HTMLElement>) => {
    updateCursorPosition(event.clientX, event.clientY);
  };

  const handleStageMouseLeave = () => {
    // Hold-on-leave: keep parallax at its current settled position instead of snapping back to center.
    // Lock target to current so it stops drifting immediately until the cursor re-enters.
    targetParallaxRef.current = { ...currentParallaxRef.current };
    setHoveredId(null);
    setFloatingLabel(null);
  };

  const anchorLabelToElement = (
    element: HTMLElement,
    text: string,
    subtext: string,
    kind: 'inspect' | 'enter'
  ) => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const stageRect = stageEl.getBoundingClientRect();
    const elRect = element.getBoundingClientRect();
    const centerX = elRect.left - stageRect.left + elRect.width * 0.5;
    const topY = elRect.top - stageRect.top + elRect.height * 0.25;
    const clamped = clampTooltipPosition(
      centerX,
      topY,
      stageRect.width,
      stageRect.height
    );
    setFloatingLabel({ text, subtext, kind, x: clamped.x, y: clamped.y });
  };

  const handleHotspotEnter = (
    hotspot: ProjectPlaceholderSlot,
    event: MouseEvent<HTMLButtonElement>
  ) => {
    setHoveredId(hotspot.id);
    updateCursorPosition(event.clientX, event.clientY, {
      text: `Inspect: ${hotspot.hotspotLabel}`,
      subtext: hotspot.title,
      kind: 'inspect',
    });
  };

  const handleDoorwayEnter = (
    doorway: DoorwayLink,
    event: MouseEvent<HTMLElement>
  ) => {
    setHoveredId(`door-${doorway.target}`);
    if (doorway.hideTooltip) {
      updateCursorPosition(event.clientX, event.clientY);
      setFloatingLabel(null);
      return;
    }
    updateCursorPosition(event.clientX, event.clientY, {
      text: `Enter: ${doorway.label}`,
      subtext: doorway.doorLabel ?? doorway.wingNote,
      kind: 'enter',
    });
  };

  const handleDoorwayActivate = (doorway: DoorwayLink) => {
    const requiredClicks = doorway.requiredClicks ?? 1;
    if (requiredClicks <= 1) {
      onNavigateRoom(doorway.target);
      return;
    }

    const key = `${room.id}-${doorway.target}`;
    const prev = secretClicksRef.current[key] ?? { count: 0, lastClickMs: 0 };
    const result = advanceSecretClickSequence(prev, Date.now(), requiredClicks);
    secretClicksRef.current[key] = {
      count: result.count,
      lastClickMs: result.lastClickMs,
    };

    if (result.activated) {
      onNavigateRoom(doorway.target);
    }
  };

  const clearHover = (id: string) => {
    setHoveredId((current) => (current === id ? null : current));
    setFloatingLabel(null);
  };

  return (
    <main
      key={room.id}
      className="room-crossfade relative flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center bg-[#120e0b] px-3 py-4 sm:px-6 sm:py-5"
    >
      {/* Dominant 16:9 Playable 2.5D Diorama Stage */}
      <section
        ref={stageRef}
        aria-label={`${room.roomTitle} interactive diorama`}
        data-testid={`diorama-stage-${room.id}`}
        data-debug-hitboxes={debugHitboxes ? 'true' : 'false'}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        className="relative aspect-[16/9] w-full max-w-[1380px] overflow-hidden rounded-sm border border-[rgba(197,155,83,0.35)] bg-[#120e0b] shadow-[0_28px_80px_rgba(0,0,0,0.78)] max-h-[calc(100vh-6.25rem)]"
      >
        {/* Parallax Diorama Plane: Painted Plate + Pinned Diegetic Hitboxes */}
        <div
          ref={planeRef}
          data-testid="diorama-parallax-plane"
          style={{
            transform: `translate3d(0%, 0%, 0) scale(${DEFAULT_PARALLAX_CONFIG.scale})`,
          }}
          className="absolute inset-0 will-change-transform"
        >
          {/* Main 16:9 Painted Background Plate */}
          <img
            src={midgroundSrc}
            alt={`${room.roomTitle} candlelit illustration`}
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full select-none object-cover"
          />

          {/* Subtle Atmospheric Moonlight Beam & Warm Candle Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 30% 60% at 59% 38%, rgba(212, 224, 238, 0.08) 0%, transparent 72%), radial-gradient(ellipse 95% 88% at 50% 50%, transparent 62%, rgba(18, 14, 11, 0.5) 100%)',
            }}
          />

          {/* Optional Foreground Cutout Layer (when populated in ASSET_MANIFEST) */}
          {foregroundSrc && (
            <img
              src={foregroundSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              draggable={false}
              className="pointer-events-none absolute inset-0 z-30 h-full w-full select-none object-cover"
            />
          )}

          {/* Diegetic Project Hitboxes (Invisible until hovered/focused or Debug H toggled) */}
          {room.hotspots.map((hotspot) => {
            if (!hotspot.hitbox) return null;
            const isHovered = hoveredId === hotspot.id;
            const hb = hotspot.hitbox;
            return (
              <button
                key={hotspot.id}
                type="button"
                data-testid={`hitbox-${hotspot.id}`}
                aria-label={`Inspect: ${hotspot.hotspotLabel} — ${hotspot.title}`}
                onClick={() => onSelectHotspot(hotspot)}
                onMouseEnter={(e) => handleHotspotEnter(hotspot, e)}
                onMouseMove={(e) => handleHotspotEnter(hotspot, e)}
                onMouseLeave={() => clearHover(hotspot.id)}
                onFocus={(e) => {
                  setHoveredId(hotspot.id);
                  anchorLabelToElement(
                    e.currentTarget,
                    `Inspect: ${hotspot.hotspotLabel}`,
                    hotspot.title,
                    'inspect'
                  );
                }}
                onBlur={() => clearHover(hotspot.id)}
                style={{
                  left: `${hb.left}%`,
                  top: `${hb.top}%`,
                  width: `${hb.width}%`,
                  height: `${hb.height}%`,
                  zIndex: hb.zIndex ?? 15,
                  borderRadius: hb.borderRadius ?? '12%',
                }}
                className={`group absolute cursor-pointer transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] ${
                  debugHitboxes
                    ? 'border-2 border-dashed border-[#e08a42] bg-[#e08a42]/14'
                    : 'border border-transparent bg-transparent'
                }`}
              >
                {/* Warm Golden Feathered Glow Layer */}
                <span
                  aria-hidden="true"
                  style={{ borderRadius: hb.borderRadius ?? '12%' }}
                  className={`diegetic-glow pointer-events-none absolute inset-0 transition-opacity duration-200 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {/* Debug Coordinates Overlay (Visible ONLY when H key debug mode is active) */}
                {debugHitboxes && (
                  <span
                    className={`pointer-events-none absolute top-1 rounded-xs bg-[#120e0b]/92 px-1.5 py-0.5 font-mono text-[10px] leading-tight text-[#e9dec9] shadow-sm ${
                      hb.left > 75 ? 'right-3 text-right' : 'left-1 text-left'
                    }`}
                  >
                    <span className="block text-[#e08a42]">{hotspot.hotspotLabel}</span>
                    <span className="block text-[9px] text-[#a8967c]">
                      L:{hb.left}% T:{hb.top}% · {hb.width}×{hb.height}%
                    </span>
                  </span>
                )}
              </button>
            );
          })}

          {/* Diegetic Doorway & Secret Passage Navigation Hitboxes */}
          {room.doorways?.map((doorway) => {
            if (!doorway.hitbox) return null;
            const doorId = `door-${doorway.target}`;
            const isHovered = hoveredId === doorId;
            const hb = doorway.hitbox;
            const sharedStyle = {
              left: `${hb.left}%`,
              top: `${hb.top}%`,
              width: `${hb.width}%`,
              height: `${hb.height}%`,
              zIndex: hb.zIndex ?? 15,
              borderRadius: hb.borderRadius ?? '18% 18% 0 0',
            };
            const sharedClassName = `group absolute block cursor-pointer transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] ${
              debugHitboxes
                ? doorway.isSecret
                  ? 'border-2 border-dashed border-[#c59b53] bg-[#c59b53]/18'
                  : 'border-2 border-dashed border-[#5c8d89] bg-[#5c8d89]/16'
                : 'border border-transparent bg-transparent'
            }`;

            const innerContent = (
              <>
                {/* Warm Feathered Illumination */}
                <span
                  aria-hidden="true"
                  style={{ borderRadius: hb.borderRadius ?? '18% 18% 0 0' }}
                  className={`${
                    doorway.isSecret ? 'diegetic-glow' : 'diegetic-door-glow'
                  } pointer-events-none absolute inset-0 transition-opacity duration-200 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {debugHitboxes && (
                  <span
                    className={`pointer-events-none absolute top-1 rounded-xs bg-[#120e0b]/92 px-1.5 py-0.5 font-mono text-[10px] leading-tight text-[#e9dec9] shadow-sm ${
                      hb.left > 75 ? 'right-4 text-right' : 'left-1 text-left'
                    }`}
                  >
                    <span
                      className={`block ${
                        doorway.isSecret ? 'text-[#c59b53]' : 'text-[#5c8d89]'
                      }`}
                    >
                      {doorway.doorLabel ?? doorway.label}
                      {doorway.requiredClicks && doorway.requiredClicks > 1
                        ? ` (${doorway.requiredClicks}×)`
                        : ''}{' '}
                      → #/{doorway.target}
                    </span>
                    <span className="block text-[9px] text-[#a8967c]">
                      L:{hb.left}% T:{hb.top}% · {hb.width}×{hb.height}%
                    </span>
                  </span>
                )}
              </>
            );

            if (doorway.isSecret) {
              return (
                <button
                  key={doorway.target}
                  type="button"
                  data-testid={`hitbox-secret-${doorway.target}`}
                  aria-label="Upper-left balcony corner"
                  onClick={() => handleDoorwayActivate(doorway)}
                  onMouseEnter={(e) => handleDoorwayEnter(doorway, e)}
                  onMouseMove={(e) => handleDoorwayEnter(doorway, e)}
                  onMouseLeave={() => clearHover(doorId)}
                  onFocus={() => {
                    setHoveredId(doorId);
                    setFloatingLabel(null);
                  }}
                  onBlur={() => clearHover(doorId)}
                  style={sharedStyle}
                  className={sharedClassName}
                >
                  {innerContent}
                </button>
              );
            }

            return (
              <a
                key={doorway.target}
                href={formatHashRoute(doorway.target)}
                data-testid={`hitbox-door-${doorway.target}`}
                aria-label={`Enter: ${doorway.label} (${doorway.doorLabel ?? doorway.wingNote})`}
                onClick={(e) => {
                  e.preventDefault();
                  handleDoorwayActivate(doorway);
                }}
                onMouseEnter={(e) => handleDoorwayEnter(doorway, e)}
                onMouseMove={(e) => handleDoorwayEnter(doorway, e)}
                onMouseLeave={() => clearHover(doorId)}
                onFocus={(e) => {
                  setHoveredId(doorId);
                  if (!doorway.hideTooltip) {
                    anchorLabelToElement(
                      e.currentTarget,
                      `Enter: ${doorway.label}`,
                      doorway.doorLabel ?? doorway.wingNote,
                      'enter'
                    );
                  }
                }}
                onBlur={() => clearHover(doorId)}
                style={sharedStyle}
                className={sharedClassName}
              >
                {innerContent}
              </a>
            );
          })}
        </div>

        {/* Soft Drifting Dust Motes in the Moonlight (Higher foreground parallax depth) */}
        <div
          ref={motesRef}
          aria-hidden="true"
          data-testid="moonlight-dust-motes"
          className="pointer-events-none absolute -inset-4 z-25 overflow-hidden will-change-transform"
        >
          {dustMotes.map((mote) => {
            const moteStyle = {
              left: `${mote.leftPercent}%`,
              top: `${mote.topPercent}%`,
              width: `${mote.sizePx}px`,
              height: `${mote.sizePx}px`,
              '--mote-duration': `${mote.durationSec}s`,
              '--mote-delay': `${mote.delaySec}s`,
              '--mote-dx': `${mote.driftX}px`,
              '--mote-dy': `${mote.driftY}px`,
              '--mote-opacity': String(mote.opacity),
              backgroundColor:
                mote.warmth === 'moonlight'
                  ? 'rgba(232, 238, 246, 0.85)'
                  : 'rgba(232, 186, 114, 0.8)',
              boxShadow:
                mote.warmth === 'moonlight'
                  ? '0 0 6px rgba(214, 228, 246, 0.55)'
                  : '0 0 6px rgba(224, 138, 66, 0.45)',
            } as CSSProperties;

            return (
              <span
                key={mote.id}
                style={moteStyle}
                className="dust-mote absolute rounded-full"
              />
            );
          })}
        </div>

        {/* Floating Cursor Label (Only visible when hovering/focusing an interactive object or doorway) */}
        {floatingLabel && (
          <div
            role="status"
            aria-live="polite"
            data-testid="diorama-cursor-label"
            style={{
              transform: `translate3d(${Math.round(floatingLabel.x)}px, ${Math.round(floatingLabel.y)}px, 0)`,
            }}
            className="pointer-events-none absolute top-0 left-0 z-40 rounded-sm border border-[rgba(197,155,83,0.55)] bg-[#120e0b]/92 px-3 py-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.72)] backdrop-blur-xs transition-opacity duration-150"
          >
            <p
              className={`font-display text-sm font-semibold leading-tight whitespace-nowrap ${
                floatingLabel.kind === 'enter' ? 'text-[#c59b53]' : 'text-[#e9dec9]'
              }`}
            >
              {floatingLabel.text}
            </p>
            <p className="mt-0.5 font-mono text-[10px] leading-tight text-[#a8967c] whitespace-nowrap">
              {floatingLabel.subtext}
            </p>
          </div>
        )}

        {/* Quiet Debug Mode Pill (Strictly hidden unless H key toggled on) */}
        {debugHitboxes && (
          <div
            data-testid="hitbox-debug-banner"
            className="pointer-events-none absolute top-3 right-3 z-40 rounded-sm border border-[#e08a42]/60 bg-[#120e0b]/90 px-3 py-1 font-mono text-[11px] text-[#e08a42]"
          >
            Hitbox Debug Active · Press H to hide
          </div>
        )}

        {/* Area Title Card: Fades in on room entry and gently fades out after 3 seconds */}
        <div
          data-testid="room-title-plate"
          data-visible={titleVisible ? 'true' : 'false'}
          className={`pointer-events-none absolute bottom-4 left-4 z-30 rounded-sm border border-[rgba(197,155,83,0.38)] bg-[#120e0b]/88 px-4 py-2.5 backdrop-blur-xs transition-opacity duration-700 ease-out sm:bottom-6 sm:left-6 sm:px-5 sm:py-3 ${
            titleVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p className="font-mono text-[11px] tracking-wide text-[#c59b53]">
            {room.wingKicker}
          </p>
          <h1 className="mt-0.5 font-display text-xl font-semibold leading-tight text-[#e9dec9] sm:text-2xl">
            {room.roomTitle}
          </h1>
        </div>
      </section>

      {/* Mobile Touch Index (Clean accessible controls below diorama on small screens) */}
      <section
        aria-label={`${room.roomTitle} touch directory`}
        className="mt-4 w-full max-w-[1380px] space-y-2.5 md:hidden"
      >
        <p className="font-mono text-[11px] text-[#a8967c]">
          Inspect in {room.roomTitle}
        </p>
        <div className="grid grid-cols-1 gap-2">
          {room.hotspots.map((hotspot) => (
            <button
              key={hotspot.id}
              type="button"
              onClick={() => onSelectHotspot(hotspot)}
              className="flex min-h-[48px] w-full flex-col items-start rounded-sm border border-[rgba(197,155,83,0.32)] bg-[#1c1511] px-4 py-3 text-left transition-colors hover:border-[#c59b53]"
            >
              <span className="font-display text-lg font-semibold text-[#e9dec9]">
                {hotspot.hotspotLabel}
              </span>
              <span className="mt-0.5 font-mono text-[11px] text-[#a8967c]">
                {hotspot.title}
              </span>
            </button>
          ))}
        </div>

        {room.doorways && room.doorways.some((d) => !d.isSecret) && (
          <div className="pt-2">
            <p className="mb-2 font-mono text-[11px] text-[#5c8d89]">
              Doorways
            </p>
            <div className="grid grid-cols-1 gap-2">
              {room.doorways
                .filter((d) => !d.isSecret)
                .map((doorway) => (
                  <a
                    key={doorway.target}
                    href={formatHashRoute(doorway.target)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateRoom(doorway.target);
                    }}
                    className="flex min-h-[46px] items-center justify-between rounded-sm border border-[rgba(92,141,137,0.4)] bg-[#1c1511] px-4 py-2.5 text-sm text-[#e9dec9]"
                  >
                    <span className="font-display text-base font-semibold">
                      <span aria-hidden="true" className="mr-2">
                        {doorway.emoji}
                      </span>
                      {doorway.doorLabel ?? doorway.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#5c8d89]">
                      Enter {doorway.label} →
                    </span>
                  </a>
                ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
