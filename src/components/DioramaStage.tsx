import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { soundEngine } from '../audio/soundEngine';
import type {
  AmbientEasterEgg,
  DoorwayLink,
  ProjectPlaceholderSlot,
  RoomConfig,
} from '../data/manorData';
import {
  CANDLE_FLICKER_DURATION_MS,
  createInitialWindowEggState,
  evaluateWindowClick,
  FIREPLACE_SURGE_DURATION_MS,
  GOBLIN_ANIMATE_DURATION_MS,
  pickNextQuip,
  QUIP_DISPLAY_DURATION_MS,
  WINDOW_RATTLE_DURATION_MS,
  WINDOW_REPAIR_DURATION_MS,
  type WindowEggState,
} from '../utils/ambientEggs';
import {
  advanceCircleTrace,
  advanceClickSequence,
  advanceSecretClickSequence,
  CIRCLE_TRACE_TARGET_DEG,
  clampTooltipPosition,
  computeTargetParallax,
  createInitialCircleTraceState,
  DEFAULT_PARALLAX_CONFIG,
  generateFoyerDustMotes,
  generateMoonlightDustMotes,
  generateTheaterDustMotes,
  generateWarmDustMotes,
  getSecretPassageKey,
  isPointInRect,
  markSecretPassagePromptSeen,
  readSeenSecretPassages,
  shouldShowSecretPassagePrompt,
  stepDampedParallax,
  writeSeenSecretPassages,
  type CircleTraceState,
  type ParallaxVector,
  type SecretClickState,
} from '../utils/diorama';
import { formatHashRoute, type RoomRouteId } from '../utils/router';
import { SecretPassageModal } from './SecretPassageModal';

interface DioramaStageProps {
  room: RoomConfig;
  midgroundSrc: string;
  foregroundSrc: string | null;
  isModalOpen?: boolean;
  onSelectHotspot: (hotspot: ProjectPlaceholderSlot) => void;
  onNavigateRoom: (roomId: RoomRouteId) => void;
  onSecretPassageFound?: (passageKey: string) => void;
}

interface HoveredLabelState {
  text: string;
  subtext: string;
  kind: 'inspect' | 'enter';
  x: number;
  y: number;
}

interface CircleTraceVisual {
  key: string;
  progress: number;
  angleRad: number;
}

const RUNE_DOT_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export function DioramaStage({
  room,
  midgroundSrc,
  foregroundSrc,
  isModalOpen = false,
  onSelectHotspot,
  onNavigateRoom,
  onSecretPassageFound,
}: DioramaStageProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);
  const motesRef = useRef<HTMLDivElement | null>(null);

  const targetParallaxRef = useRef<ParallaxVector>({ x: 0, y: 0 });
  const currentParallaxRef = useRef<ParallaxVector>({ x: 0, y: 0 });
  const isModalOpenRef = useRef<boolean>(isModalOpen);
  const secretClicksRef = useRef<Record<string, SecretClickState>>({});
  const circleTracesRef = useRef<Record<string, CircleTraceState>>({});
  const secretDoorRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const sequenceStepRef = useRef<number>(0);
  const seenSecretPromptsRef = useRef<Set<string>>(readSeenSecretPassages());
  const rafIdRef = useRef<number | null>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [floatingLabel, setFloatingLabel] = useState<HoveredLabelState | null>(null);
  const [titleVisible, setTitleVisible] = useState(false);
  const [debugHitboxes, setDebugHitboxes] = useState(false);
  const [traceVisual, setTraceVisual] = useState<CircleTraceVisual | null>(null);
  const [secretPromptDoorway, setSecretPromptDoorway] = useState<DoorwayLink | null>(null);
  const [sequenceStepDebug, setSequenceStepDebug] = useState<number>(0);
  const [ambientBursts, setAmbientBursts] = useState<Record<string, number>>({});
  const [crackedWindows, setCrackedWindows] = useState<Record<string, boolean>>({});
  const [ambientQuip, setAmbientQuip] = useState<{
    id: string;
    nonce: number;
    text: string;
    leftPercent: number;
    topPercent: number;
  } | null>(null);

  const windowStatesRef = useRef<Record<string, WindowEggState>>({});
  const quipCursorsRef = useRef<Record<string, number>>({});
  const ambientTimersRef = useRef<number[]>([]);

  const effectiveModalOpen = isModalOpen || secretPromptDoorway !== null;

  const dustMotes = useMemo(() => {
    if (room.id === 'library') return generateMoonlightDustMotes(28);
    if (room.id === 'foyer') return generateFoyerDustMotes(28);
    if (room.id === 'theater') return generateTheaterDustMotes(28);
    return generateWarmDustMotes(28);
  }, [room.id]);

  const clearAmbientTimers = useCallback(() => {
    for (const id of ambientTimersRef.current) {
      window.clearTimeout(id);
    }
    ambientTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearAmbientTimers();
    };
  }, [clearAmbientTimers]);

  // Reset room-local secret trace, sequence progress, ambient effects, and confirmation note on wing switch
  useEffect(() => {
    clearAmbientTimers();
    secretClicksRef.current = {};
    circleTracesRef.current = {};
    windowStatesRef.current = {};
    quipCursorsRef.current = {};
    sequenceStepRef.current = 0;
    setSequenceStepDebug(0);
    setTraceVisual(null);
    setSecretPromptDoorway(null);
    setHoveredId(null);
    setFloatingLabel(null);
    setAmbientBursts({});
    setCrackedWindows({});
    setAmbientQuip(null);
  }, [room.id, clearAmbientTimers]);

  // Freeze parallax immediately when a folio or secret passage modal opens and clear hover overlays
  useEffect(() => {
    isModalOpenRef.current = effectiveModalOpen;
    if (effectiveModalOpen) {
      targetParallaxRef.current = { ...currentParallaxRef.current };
      setHoveredId(null);
      setFloatingLabel(null);
      setTraceVisual(null);
    }
  }, [effectiveModalOpen]);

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

  // Subtle damped 2.5D mouse parallax (runs without React re-renders; pauses rAF completely while modal is open)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const baseScale = DEFAULT_PARALLAX_CONFIG.scale;

    if (reducedMotion) {
      if (planeRef.current) {
        planeRef.current.style.transform = `translate3d(0%, 0%, 0) scale(${baseScale})`;
      }
      return;
    }

    if (effectiveModalOpen) {
      return;
    }

    let running = true;
    const tick = () => {
      if (!running || isModalOpenRef.current) return;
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
        // Slightly stronger foreground parallax on floating dust motes
        const moteX = next.x * 1.45;
        const moteY = next.y * 1.45;
        motesRef.current.style.transform = `translate3d(${moteX.toFixed(3)}%, ${moteY.toFixed(3)}%, 0)`;
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
    return () => {
      running = false;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [room.id, effectiveModalOpen]);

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
    circleTracesRef.current = {};
    setTraceVisual(null);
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
    if (hoveredId !== hotspot.id) {
      soundEngine.playHoverTick();
    }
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
    const doorId = `door-${doorway.target}`;
    if (!doorway.hideTooltip && hoveredId !== doorId) {
      soundEngine.playHoverTick();
    }
    setHoveredId(doorId);
    if (doorway.hideTooltip) {
      updateCursorPosition(event.clientX, event.clientY);
      setFloatingLabel(null);
      return;
    }
    updateCursorPosition(event.clientX, event.clientY, {
      text: doorway.hoverLabel ?? `Enter: ${doorway.label}`,
      subtext: doorway.doorLabel ?? doorway.wingNote,
      kind: 'enter',
    });
  };

  const resetCircleTrace = useCallback((traceKey: string) => {
    circleTracesRef.current[traceKey] = createInitialCircleTraceState();
    setTraceVisual((prev) => (prev?.key === traceKey ? null : prev));
  }, []);

  const triggerSecretDoorway = useCallback(
    (doorway: DoorwayLink) => {
      const passageKey = getSecretPassageKey(room.id, doorway.target);
      onSecretPassageFound?.(passageKey);
      if (
        shouldShowSecretPassagePrompt(
          seenSecretPromptsRef.current,
          passageKey,
          doorway.confirmPrompt
        )
      ) {
        const updated = markSecretPassagePromptSeen(seenSecretPromptsRef.current, passageKey);
        seenSecretPromptsRef.current = updated;
        writeSeenSecretPassages(updated);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        targetParallaxRef.current = { ...currentParallaxRef.current };
        setTraceVisual(null);
        setHoveredId(null);
        setFloatingLabel(null);
        setSecretPromptDoorway(doorway);
      } else {
        onNavigateRoom(doorway.target);
      }
    },
    [room.id, onNavigateRoom, onSecretPassageFound]
  );

  const handleStagePointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (isModalOpenRef.current) return;
      const circleDoorways = room.doorways?.filter(
        (doorway) => doorway.activationMode === 'circle-trace'
      );
      if (!circleDoorways || circleDoorways.length === 0) return;

      for (const doorway of circleDoorways) {
        const traceKey = `${room.id}-${doorway.target}`;
        const el = secretDoorRefs.current[doorway.target];
        if (!el) continue;

        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;

        if (!isPointInRect(event.clientX, event.clientY, rect, 8)) {
          if (circleTracesRef.current[traceKey]?.lastAngleRad != null) {
            resetCircleTrace(traceKey);
          }
          const doorId = `door-${doorway.target}`;
          setHoveredId((current) => (current === doorId ? null : current));
          continue;
        }

        const prev = circleTracesRef.current[traceKey] ?? createInitialCircleTraceState();
        const centerX = rect.left + rect.width * 0.5;
        const centerY = rect.top + rect.height * 0.54;
        const targetDeg = doorway.circleTraceTargetDeg ?? CIRCLE_TRACE_TARGET_DEG;

        const next = advanceCircleTrace(
          prev,
          event.clientX,
          event.clientY,
          centerX,
          centerY,
          targetDeg
        );

        circleTracesRef.current[traceKey] = {
          lastAngleRad: next.lastAngleRad,
          cumulativeRad: next.cumulativeRad,
          completed: next.completed,
        };

        if (next.completed) {
          circleTracesRef.current[traceKey] = createInitialCircleTraceState();
          triggerSecretDoorway(doorway);
          return;
        }

        if (next.lastAngleRad !== null) {
          setTraceVisual({
            key: traceKey,
            progress: next.progress,
            angleRad: next.lastAngleRad,
          });
        }
      }
    },
    [room.doorways, room.id, resetCircleTrace, triggerSecretDoorway]
  );

  const handleDoorwayActivate = (doorway: DoorwayLink) => {
    if (doorway.activationMode === 'circle-trace') {
      // Circle-trace secret passages do not trigger on simple click
      return;
    }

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
      triggerSecretDoorway(doorway);
    }
  };

  const handleConfirmSecretPassage = useCallback(() => {
    const target = secretPromptDoorway?.target;
    circleTracesRef.current = {};
    setTraceVisual(null);
    setSecretPromptDoorway(null);
    if (target) {
      onNavigateRoom(target);
    }
  }, [secretPromptDoorway, onNavigateRoom]);

  const handleDeclineSecretPassage = useCallback(() => {
    circleTracesRef.current = {};
    setTraceVisual(null);
    setSecretPromptDoorway(null);
  }, []);

  const resetClickSequence = useCallback(() => {
    sequenceStepRef.current = 0;
    setSequenceStepDebug(0);
  }, []);

  const handleSequenceNodeClick = useCallback(
    (nodeId: string) => {
      const seq = room.secretSequence;
      if (!seq) return;
      const res = advanceClickSequence(sequenceStepRef.current, nodeId, seq.order);
      sequenceStepRef.current = res.nextStep;
      setSequenceStepDebug(res.nextStep);

      if (res.completed) {
        const unlocked = room.hotspots.find((h) => h.id === seq.unlockHotspotId);
        if (unlocked) {
          onSelectHotspot(unlocked);
        }
      }
    },
    [room.secretSequence, room.hotspots, onSelectHotspot]
  );

  const handleHotspotClick = useCallback(
    (hotspot: ProjectPlaceholderSlot) => {
      const seq = room.secretSequence;
      if (seq) {
        const res = advanceClickSequence(sequenceStepRef.current, hotspot.id, seq.order);
        sequenceStepRef.current = res.nextStep;
        setSequenceStepDebug(res.nextStep);
        if (res.completed) {
          const unlocked = room.hotspots.find((h) => h.id === seq.unlockHotspotId);
          if (unlocked) {
            onSelectHotspot(unlocked);
            return;
          }
        }
      }
      onSelectHotspot(hotspot);
    },
    [room.secretSequence, room.hotspots, onSelectHotspot]
  );

  const handleAmbientPropClick = useCallback((prop: AmbientEasterEgg) => {
    const now = Date.now();
    const hb = prop.hitbox;
    const anchorX = Math.max(12, Math.min(88, hb.left + hb.width * 0.5));
    const anchorY = Math.max(8, hb.top - 1);

    const scheduleTimer = (cb: () => void, delayMs: number) => {
      const id = window.setTimeout(cb, delayMs);
      ambientTimersRef.current.push(id);
    };

    const showQuip = (text: string, customY?: number) => {
      if (!text) return;
      const nonce = now + Math.random();
      setAmbientQuip({ id: prop.id, nonce, text, leftPercent: anchorX, topPercent: customY ?? anchorY });
      scheduleTimer(() => {
        setAmbientQuip((prev) => (prev?.nonce === nonce ? null : prev));
      }, QUIP_DISPLAY_DURATION_MS);
    };

    const triggerBurst = (durationMs: number) => {
      const token = now + Math.floor(Math.random() * 1000);
      setAmbientBursts((prev) => ({ ...prev, [prop.id]: token }));
      scheduleTimer(() => {
        setAmbientBursts((prev) => {
          if (prev[prop.id] !== token) return prev;
          const next = { ...prev };
          delete next[prop.id];
          return next;
        });
      }, durationMs);
    };

    if (prop.kind === 'candle') {
      soundEngine.playCandleFlicker();
      triggerBurst(CANDLE_FLICKER_DURATION_MS);
      return;
    }

    if (prop.kind === 'goblin') {
      soundEngine.playGoblinSqueak();
      triggerBurst(GOBLIN_ANIMATE_DURATION_MS);
      if (prop.quips && prop.quips.length > 0) {
        const cursor = quipCursorsRef.current[prop.id] ?? 0;
        quipCursorsRef.current[prop.id] = cursor + 1;
        showQuip(pickNextQuip(prop.quips, cursor), Math.max(6, hb.top + (hb.top < 6 ? hb.height + 2 : -1)));
      }
      return;
    }

    if (prop.kind === 'goblin-mug') {
      soundEngine.playGoblinMugToast();
      triggerBurst(GOBLIN_ANIMATE_DURATION_MS);
      if (prop.quips && prop.quips.length > 0) {
        const cursor = quipCursorsRef.current[prop.id] ?? 0;
        quipCursorsRef.current[prop.id] = cursor + 1;
        showQuip(pickNextQuip(prop.quips, cursor));
      }
      return;
    }

    if (prop.kind === 'fireplace') {
      soundEngine.playFireplaceSurge();
      triggerBurst(FIREPLACE_SURGE_DURATION_MS);
      if (prop.quips && prop.quips.length > 0) {
        const cursor = quipCursorsRef.current[prop.id] ?? 0;
        quipCursorsRef.current[prop.id] = cursor + 1;
        showQuip(pickNextQuip(prop.quips, cursor), hb.top - 10);
      }
      return;
    }

    if (prop.kind === 'window') {
      const prevState = windowStatesRef.current[prop.id] ?? createInitialWindowEggState();
      const { shatter, nextState } = evaluateWindowClick(
        prevState,
        now,
        Boolean(prop.allowRareShatter)
      );
      windowStatesRef.current[prop.id] = nextState;

      if (shatter) {
        soundEngine.playWindowShatter();
        triggerBurst(WINDOW_REPAIR_DURATION_MS);
        setCrackedWindows((prev) => ({ ...prev, [prop.id]: true }));
        showQuip('Oops — auto-glazing in 3… 2… 1…');
        scheduleTimer(() => {
          setCrackedWindows((prev) => {
            const next = { ...prev };
            delete next[prop.id];
            return next;
          });
        }, WINDOW_REPAIR_DURATION_MS);
      } else {
        soundEngine.playWindowTap();
        triggerBurst(WINDOW_RATTLE_DURATION_MS);
        if (prop.quips && prop.quips.length > 0) {
          const cursor = quipCursorsRef.current[prop.id] ?? 0;
          quipCursorsRef.current[prop.id] = cursor + 1;
          showQuip(pickNextQuip(prop.quips, cursor));
        }
      }
    }
  }, []);

  const clearHover = (id: string) => {
    setHoveredId((current) => (current === id ? null : current));
    setFloatingLabel(null);
  };

  return (
    <main
      key={room.id}
      onClick={resetClickSequence}
      className="room-crossfade relative flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center bg-[#120e0b] px-3 py-4 sm:px-6 sm:py-5"
    >
      {/* Dominant 16:9 Playable 2.5D Diorama Stage */}
      <section
        ref={stageRef}
        aria-label={`${room.roomTitle} interactive diorama`}
        data-testid={`diorama-stage-${room.id}`}
        data-debug-hitboxes={debugHitboxes ? 'true' : 'false'}
        data-sequence-step={room.secretSequence ? String(sequenceStepDebug) : undefined}
        onMouseMove={handleStageMouseMove}
        onPointerMove={handleStagePointerMove}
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

          {/* Subtle Atmospheric Lighting & Warm Candle Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                room.id === 'library'
                  ? 'radial-gradient(ellipse 30% 60% at 59% 38%, rgba(212, 224, 238, 0.08) 0%, transparent 72%), radial-gradient(ellipse 95% 88% at 50% 50%, transparent 62%, rgba(18, 14, 11, 0.5) 100%)'
                  : room.id === 'foyer'
                    ? 'radial-gradient(ellipse 26% 42% at 62% 28%, rgba(212, 224, 238, 0.07) 0%, transparent 72%), radial-gradient(ellipse 40% 34% at 50% 24%, rgba(242, 186, 98, 0.07) 0%, transparent 74%), radial-gradient(ellipse 95% 88% at 50% 50%, transparent 62%, rgba(18, 14, 11, 0.48) 100%)'
                    : room.id === 'theater'
                      ? 'radial-gradient(ellipse 38% 52% at 52% 28%, rgba(242, 194, 108, 0.08) 0%, transparent 74%), radial-gradient(ellipse 34% 38% at 60% 52%, rgba(196, 214, 238, 0.06) 0%, transparent 72%), radial-gradient(ellipse 95% 88% at 50% 50%, transparent 60%, rgba(18, 14, 11, 0.52) 100%)'
                      : 'radial-gradient(ellipse 32% 45% at 59% 60%, rgba(238, 148, 62, 0.09) 0%, transparent 72%), radial-gradient(ellipse 95% 88% at 50% 50%, transparent 62%, rgba(18, 14, 11, 0.48) 100%)',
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
            if (!hotspot.hitbox || hotspot.hiddenFromStage) return null;
            const isHovered = hoveredId === hotspot.id;
            const hb = hotspot.hitbox;
            return (
              <button
                key={hotspot.id}
                type="button"
                data-testid={`hitbox-${hotspot.id}`}
                aria-label={`Inspect: ${hotspot.hotspotLabel} — ${hotspot.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (e.detail > 0) {
                    e.currentTarget.blur();
                  }
                  handleHotspotClick(hotspot);
                }}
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
                className={`group absolute cursor-pointer select-none transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] ${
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

                {/* Diegetic Painted Brass Nameplate (fits inside the carved panel lines of the wooden pedestal) */}
                {hotspot.visualVariant === 'gold-plaque' && (
                  <span
                    aria-hidden="true"
                    data-testid="pedestal-gold-plaque"
                    className={`pointer-events-none absolute left-1/2 top-1/2 flex h-[38%] w-[64%] -translate-x-1/2 -translate-y-1/2 -skew-y-2 items-center justify-center transition-all duration-200 ${
                      isHovered
                        ? 'scale-[1.06] brightness-125'
                        : 'brightness-95'
                    }`}
                  >
                    <svg
                      viewBox="0 0 96 28"
                      className="h-full w-full overflow-visible"
                    >
                      <defs>
                        <linearGradient id="pedestal-plaque-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#d4b062" />
                          <stop offset="45%" stopColor="#a97c34" />
                          <stop offset="100%" stopColor="#5e3f14" />
                        </linearGradient>
                        <linearGradient id="pedestal-plaque-inner" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#8d6524" />
                          <stop offset="48%" stopColor="#bc9042" />
                          <stop offset="100%" stopColor="#6f4b18" />
                        </linearGradient>
                      </defs>
                      {/* Subtle inset shadow on wood panel */}
                      <rect
                        x="1.5"
                        y="2.5"
                        width="93"
                        height="24.5"
                        rx="2"
                        fill="rgba(10, 6, 4, 0.58)"
                      />
                      {/* Beveled antiqued brass border */}
                      <rect
                        x="1"
                        y="1"
                        width="94"
                        height="25"
                        rx="1.8"
                        fill="url(#pedestal-plaque-gold)"
                        stroke="#251609"
                        strokeWidth="1.5"
                      />
                      {/* Recessed engraved plate face */}
                      <rect
                        x="4"
                        y="3.5"
                        width="88"
                        height="20"
                        rx="1"
                        fill="url(#pedestal-plaque-inner)"
                        stroke="#4d320f"
                        strokeWidth="0.9"
                      />
                      {/* Side mounting brads like an armor display nameplate */}
                      <circle cx="8" cy="13.5" r="1.4" fill="#2e1c0a" />
                      <circle cx="88" cy="13.5" r="1.4" fill="#2e1c0a" />
                      {/* Engraved armor title bar + 2 subtle description lines */}
                      <line
                        x1="24"
                        y1="8.8"
                        x2="72"
                        y2="8.8"
                        stroke="#2f1d0a"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        opacity="0.78"
                      />
                      <line
                        x1="16"
                        y1="14.2"
                        x2="80"
                        y2="14.2"
                        stroke="#35200b"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        opacity="0.68"
                      />
                      <line
                        x1="21"
                        y1="18.6"
                        x2="75"
                        y2="18.6"
                        stroke="#35200b"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        opacity="0.62"
                      />
                    </svg>
                  </span>
                )}

                {/* Debug Coordinates Overlay (Visible ONLY when H key debug mode is active) */}
                {debugHitboxes && (
                  <span
                    className={`pointer-events-none absolute top-1 rounded-xs bg-[#120e0b]/92 px-1.5 py-0.5 font-mono text-[10px] leading-tight text-[#e9dec9] shadow-sm ${
                      hb.left > 84 ? 'right-8 text-right' : 'left-1 text-left'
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
            const traceKey = `${room.id}-${doorway.target}`;
            const isHovered = hoveredId === doorId;
            const hb = doorway.hitbox;
            const activeTrace =
              doorway.activationMode === 'circle-trace' && traceVisual?.key === traceKey
                ? traceVisual
                : null;
            const traceProgress = activeTrace?.progress ?? 0;

            const glowClass =
              doorway.glowStyle === 'ember'
                ? 'diegetic-ember-glow'
                : doorway.isSecret
                  ? 'diegetic-glow'
                  : 'diegetic-door-glow';

            const sharedStyle = {
              left: `${hb.left}%`,
              top: `${hb.top}%`,
              width: `${hb.width}%`,
              height: `${hb.height}%`,
              zIndex: hb.zIndex ?? 15,
              borderRadius: hb.borderRadius ?? '18% 18% 0 0',
            };
            const sharedClassName = `group absolute block cursor-pointer select-none transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] ${
              debugHitboxes
                ? doorway.isSecret
                  ? 'border-2 border-dashed border-[#c59b53] bg-[#c59b53]/18'
                  : 'border-2 border-dashed border-[#5c8d89] bg-[#5c8d89]/16'
                : 'border border-transparent bg-transparent'
            }`;

            const circle1Progress = Math.min(1, traceProgress * 2);
            const circle2Progress = Math.max(0, (traceProgress - 0.5) * 2);
            const innerCircumference = 2 * Math.PI * 29;
            const outerCircumference = 2 * Math.PI * 38;
            const sparkX = activeTrace ? 50 + Math.cos(activeTrace.angleRad) * 33.5 : 50;
            const sparkY = activeTrace ? 54 + Math.sin(activeTrace.angleRad) * 33.5 : 54;

            const debugSuffix =
              doorway.activationMode === 'circle-trace'
                ? ' (2○)'
                : doorway.requiredClicks && doorway.requiredClicks > 1
                  ? ` (${doorway.requiredClicks}×)`
                  : '';

            const innerContent = (
              <>
                {/* Warm Feathered Illumination */}
                <span
                  aria-hidden="true"
                  style={{
                    borderRadius: hb.borderRadius ?? '18% 18% 0 0',
                    opacity: isHovered ? Math.min(1, 0.78 + traceProgress * 0.22) : 0,
                  }}
                  className={`${glowClass} pointer-events-none absolute inset-0 transition-opacity duration-200`}
                />

                {/* Subtle Ember/Rune Feedback while tracing circles inside the hearth */}
                {doorway.activationMode === 'circle-trace' && traceProgress > 0.03 && (
                  <svg
                    aria-hidden="true"
                    data-testid="fireplace-ember-trace"
                    data-progress={traceProgress.toFixed(2)}
                    viewBox="0 0 100 100"
                    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  >
                    <defs>
                      <filter id="ember-rune-blur" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="1.8" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Faint dashed arcane guide track */}
                    <circle
                      cx="50"
                      cy="54"
                      r="29"
                      fill="none"
                      stroke="rgba(246, 198, 108, 0.22)"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                    />

                    {/* Circle 1 progress: warm glowing ember arc */}
                    <circle
                      cx="50"
                      cy="54"
                      r="29"
                      fill="none"
                      stroke="#f2a654"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeDasharray={innerCircumference}
                      strokeDashoffset={innerCircumference * (1 - circle1Progress)}
                      transform="rotate(-90 50 54)"
                      filter="url(#ember-rune-blur)"
                      opacity={0.45 + circle1Progress * 0.5}
                    />

                    {/* Circle 2 progress: outer golden arcane halo */}
                    {circle2Progress > 0.01 && (
                      <circle
                        cx="50"
                        cy="54"
                        r="38"
                        fill="none"
                        stroke="#f8d48b"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeDasharray={outerCircumference}
                        strokeDashoffset={outerCircumference * (1 - circle2Progress)}
                        transform="rotate(-90 50 54)"
                        filter="url(#ember-rune-blur)"
                        opacity={0.4 + circle2Progress * 0.6}
                      />
                    )}

                    {/* Eight subtle ember rune pips illuminating sequentially */}
                    {RUNE_DOT_ANGLES.map((deg, idx) => {
                      const threshold = (idx + 1) / RUNE_DOT_ANGLES.length;
                      const lit = traceProgress >= threshold * 0.92;
                      const rad = ((deg - 90) * Math.PI) / 180;
                      const rx = 50 + Math.cos(rad) * 33.5;
                      const ry = 54 + Math.sin(rad) * 33.5;
                      return (
                        <circle
                          key={deg}
                          cx={rx}
                          cy={ry}
                          r={lit ? 1.8 : 1.1}
                          fill={lit ? '#ffdfa0' : 'rgba(224, 138, 66, 0.35)'}
                          filter={lit ? 'url(#ember-rune-blur)' : undefined}
                        />
                      );
                    })}

                    {/* Live glowing ember spark tracking cursor angle */}
                    <circle
                      cx={sparkX}
                      cy={sparkY}
                      r="2.6"
                      fill="#fff0c8"
                      filter="url(#ember-rune-blur)"
                    />
                  </svg>
                )}

                {debugHitboxes && (
                  <span
                    className={`pointer-events-none absolute top-1 rounded-xs bg-[#120e0b]/92 px-1.5 py-0.5 font-mono text-[10px] leading-tight text-[#e9dec9] shadow-sm ${
                      hb.left > 84 ? 'right-8 text-right' : 'left-1 text-left'
                    }`}
                  >
                    <span
                      className={`block ${
                        doorway.isSecret ? 'text-[#c59b53]' : 'text-[#5c8d89]'
                      }`}
                    >
                      {doorway.doorLabel ?? doorway.label}
                      {debugSuffix} → #/{doorway.target}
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
                  ref={(node) => {
                    secretDoorRefs.current[doorway.target] = node;
                  }}
                  type="button"
                  data-testid={`hitbox-secret-${doorway.target}`}
                  data-trace-progress={
                    doorway.activationMode === 'circle-trace'
                      ? traceProgress.toFixed(2)
                      : undefined
                  }
                  aria-label={doorway.ariaLabel ?? doorway.doorLabel ?? 'Hidden passage'}
                  onDragStart={(e) => e.preventDefault()}
                  onClick={() => handleDoorwayActivate(doorway)}
                  onMouseEnter={(e) => handleDoorwayEnter(doorway, e)}
                  onMouseMove={(e) => handleDoorwayEnter(doorway, e)}
                  onPointerLeave={() => {
                    if (doorway.activationMode !== 'circle-trace') {
                      clearHover(doorId);
                    }
                  }}
                  onMouseLeave={() => {
                    if (doorway.activationMode !== 'circle-trace') {
                      clearHover(doorId);
                    }
                  }}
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
                aria-label={
                  doorway.hoverLabel
                    ? `${doorway.hoverLabel} (${doorway.doorLabel ?? doorway.wingNote})`
                    : `Enter: ${doorway.label} (${doorway.doorLabel ?? doorway.wingNote})`
                }
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  resetClickSequence();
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
                      doorway.hoverLabel ?? `Enter: ${doorway.label}`,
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

          {/* Secret Ordered Sequence Nodes (e.g. Blue Armor -> Gold Armor -> Portrait; glow on hover, no tooltip) */}
          {room.secretSequence?.nodes.map((node) => {
            const nodeHoverKey = `seq-${node.id}`;
            const isHovered = hoveredId === nodeHoverKey;
            const hb = node.hitbox;
            const stepIndex = room.secretSequence?.order.indexOf(node.id) ?? -1;
            return (
              <button
                key={node.id}
                type="button"
                data-testid={`hitbox-seq-${node.id}`}
                aria-label={node.ariaLabel}
                onDragStart={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (e.detail > 0) {
                    e.currentTarget.blur();
                  }
                  handleSequenceNodeClick(node.id);
                }}
                onMouseEnter={(e) => {
                  setHoveredId(nodeHoverKey);
                  updateCursorPosition(e.clientX, e.clientY);
                  setFloatingLabel(null);
                }}
                onMouseMove={(e) => {
                  setHoveredId(nodeHoverKey);
                  updateCursorPosition(e.clientX, e.clientY);
                  setFloatingLabel(null);
                }}
                onMouseLeave={() => clearHover(nodeHoverKey)}
                onFocus={() => {
                  setHoveredId(nodeHoverKey);
                  setFloatingLabel(null);
                }}
                onBlur={() => clearHover(nodeHoverKey)}
                style={{
                  left: `${hb.left}%`,
                  top: `${hb.top}%`,
                  width: `${hb.width}%`,
                  height: `${hb.height}%`,
                  zIndex: hb.zIndex ?? 16,
                  borderRadius: hb.borderRadius ?? '16%',
                }}
                className={`group absolute block cursor-pointer select-none transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] ${
                  debugHitboxes
                    ? 'border-2 border-dashed border-[#c59b53] bg-[#c59b53]/18'
                    : 'border border-transparent bg-transparent'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ borderRadius: hb.borderRadius ?? '16%' }}
                  className={`diegetic-glow pointer-events-none absolute inset-0 transition-opacity duration-200 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {debugHitboxes && (
                  <span
                    className={`pointer-events-none absolute top-1 rounded-xs bg-[#120e0b]/92 px-1.5 py-0.5 font-mono text-[10px] leading-tight text-[#e9dec9] shadow-sm ${
                      hb.left > 84 ? 'right-8 text-right' : 'left-1 text-left'
                    }`}
                  >
                    <span className="block text-[#c59b53]">
                      {node.label}
                      {stepIndex >= 0 ? ` (#${stepIndex + 1})` : ''}
                    </span>
                    <span className="block text-[9px] text-[#a8967c]">
                      L:{hb.left}% T:{hb.top}% · {hb.width}×{hb.height}%
                    </span>
                  </span>
                )}
              </button>
            );
          })}

          {/* Subtle Ambient Easter Eggs (Candles, Foyer Goblins, Fireplace Flare, Windows) */}
          {room.ambientProps?.map((prop) => {
            const hb = prop.hitbox;
            const burstKey = ambientBursts[prop.id];
            const isActive = Boolean(burstKey);
            const isCracked = Boolean(crackedWindows[prop.id]);

            const animClass =
              isActive && prop.kind === 'goblin'
                ? 'goblin-wiggle-active'
                : isActive && prop.kind === 'goblin-mug'
                  ? 'goblin-toast-active'
                  : '';

            return (
              <button
                key={prop.id}
                type="button"
                data-testid={`ambient-${prop.id}`}
                data-ambient-kind={prop.kind}
                data-ambient-active={isActive ? 'true' : 'false'}
                data-ambient-cracked={isCracked ? 'true' : 'false'}
                aria-label={prop.ariaLabel}
                onDragStart={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (e.detail > 0) {
                    e.currentTarget.blur();
                  }
                  handleAmbientPropClick(prop);
                }}
                style={{
                  left: `${hb.left}%`,
                  top: `${hb.top}%`,
                  width: `${hb.width}%`,
                  height: `${hb.height}%`,
                  zIndex: hb.zIndex ?? 17,
                  borderRadius: hb.borderRadius ?? '30%',
                }}
                className={`group absolute cursor-pointer select-none focus-visible:outline-1 focus-visible:outline-[#c59b53]/70 ${animClass} ${
                  debugHitboxes
                    ? 'border border-dashed border-[#a6d4b0]/85 bg-[#a6d4b0]/12'
                    : 'border border-transparent bg-transparent'
                }`}
              >
                {/* Candle soft warm amber flicker centered on the flame/wick (chandelier preserved unchanged) */}
                {isActive && prop.kind === 'candle' && (
                  prop.id === 'foyer-candle-chandelier' ? (
                    <span
                      key={burstKey}
                      aria-hidden="true"
                      className="chandelier-flicker-overlay pointer-events-none absolute -inset-[85%] rounded-full"
                    />
                  ) : (
                    <span
                      key={burstKey}
                      aria-hidden="true"
                      className="candle-flicker-overlay pointer-events-none absolute left-1/2 top-[22%] aspect-square w-[162%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                    />
                  )
                )}

                {/* Goblin subtle warm mischievous pulse on poke */}
                {isActive && (prop.kind === 'goblin' || prop.kind === 'goblin-mug') && (
                  <span
                    key={burstKey}
                    aria-hidden="true"
                    className="diegetic-glow pointer-events-none absolute -inset-[28%] rounded-full opacity-90"
                  />
                )}

                {/* Fireplace roaring flame surge expanding over the hearth */}
                {isActive && prop.kind === 'fireplace' && (
                  <span
                    key={burstKey}
                    aria-hidden="true"
                    className="fireplace-surge-overlay pointer-events-none absolute -inset-x-[135%] -top-[185%] -bottom-[35%] rounded-full"
                  />
                )}

                {/* Window tap shimmer or rare hairline crack repair gag */}
                {isActive && prop.kind === 'window' && !isCracked && (
                  <span
                    key={burstKey}
                    aria-hidden="true"
                    className="window-rattle-overlay pointer-events-none absolute inset-0 rounded-[inherit]"
                  />
                )}
                {isCracked && prop.kind === 'window' && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 100"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
                  >
                    <path
                      d="M50 48 L36 22 M50 48 L72 28 M50 48 L64 78 M50 48 L28 66 M36 22 L22 18 M72 28 L86 38 M64 78 L54 92"
                      stroke="rgba(232,244,255,0.88)"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                )}

                {debugHitboxes && (
                  <span className="pointer-events-none absolute -top-4 left-0 whitespace-nowrap rounded-xs bg-[#120e0b]/90 px-1 py-0.5 font-mono text-[8.5px] leading-none text-[#a6d4b0]">
                    {prop.label}
                  </span>
                )}
              </button>
            );
          })}

          {/* Brief fading quip bubble for goblins, fireplace, and window interactions */}
          {ambientQuip && (
            <div
              key={ambientQuip.nonce}
              role="status"
              aria-live="polite"
              data-testid="ambient-quip-bubble"
              style={{
                left: `${ambientQuip.leftPercent}%`,
                top: `${ambientQuip.topPercent}%`,
              }}
              className="ambient-quip pointer-events-none absolute z-40 whitespace-nowrap rounded-sm border border-[rgba(197,155,83,0.52)] bg-[#140f0c]/92 px-2.5 py-1 font-display text-xs font-medium italic text-[#f3dfb6] shadow-[0_8px_20px_rgba(0,0,0,0.75)]"
            >
              {ambientQuip.text}
            </div>
          )}
        </div>

        {/* Soft Drifting Dust Motes (Moonlight in Library; Warm Amber/Ember in Arcade) */}
        <div
          ref={motesRef}
          aria-hidden="true"
          data-testid="moonlight-dust-motes"
          className="pointer-events-none absolute -inset-4 z-25 overflow-hidden will-change-transform"
        >
          {dustMotes.map((mote) => {
            const bgColor =
              mote.warmth === 'moonlight'
                ? 'rgba(232, 238, 246, 0.85)'
                : mote.warmth === 'ember'
                  ? 'rgba(246, 152, 74, 0.85)'
                  : 'rgba(236, 194, 122, 0.82)';
            const glowShadow =
              mote.warmth === 'moonlight'
                ? '0 0 6px rgba(214, 228, 246, 0.55)'
                : mote.warmth === 'ember'
                  ? '0 0 7px rgba(235, 118, 42, 0.55)'
                  : '0 0 6px rgba(224, 138, 66, 0.45)';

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
              backgroundColor: bgColor,
              boxShadow: glowShadow,
              animationPlayState: effectiveModalOpen ? 'paused' : 'running',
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

        {/* Floating Cursor Label (Only visible when hovering/focusing a non-secret object or doorway) */}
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
          {room.hotspots
            .filter((hotspot) => !hotspot.hiddenFromStage)
            .map((hotspot) => (
              <button
                key={hotspot.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(hotspot);
                }}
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
                      {doorway.hoverLabel ?? doorway.doorLabel ?? doorway.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#5c8d89]">
                      {doorway.hoverLabel ? 'Enter →' : `Enter ${doorway.label} →`}
                    </span>
                  </a>
                ))}
            </div>
          </div>
        )}
      </section>

      {/* Parchment/Storybook Confirmation Note for Secret Passages */}
      <SecretPassageModal
        open={secretPromptDoorway !== null}
        promptText={secretPromptDoorway?.confirmPrompt ?? 'You Found a Secret Passage! Enter?'}
        onConfirm={handleConfirmSecretPassage}
        onDecline={handleDeclineSecretPassage}
      />
    </main>
  );
}
