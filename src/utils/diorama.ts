export interface ParallaxVector {
  x: number;
  y: number;
}

export interface ParallaxConfig {
  scale: number;
  maxShiftXPercent: number;
  maxShiftYPercent: number;
  damping: number;
}

export const DEFAULT_PARALLAX_CONFIG: ParallaxConfig = {
  scale: 1.048,
  maxShiftXPercent: 1.6,
  maxShiftYPercent: 1.2,
  damping: 0.08,
};

export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Converts normalized pointer coordinates (-1..1, where 0 is center)
 * into a safe, edge-clamped parallax translation percentage.
 * Opposite sign gives natural window-depth camera pan.
 */
export function computeTargetParallax(
  normalizedX: number,
  normalizedY: number,
  config: ParallaxConfig = DEFAULT_PARALLAX_CONFIG
): ParallaxVector {
  const safeMaxMargin = ((config.scale - 1) / 2) * 100;
  const effectiveMaxX = Math.min(config.maxShiftXPercent, Math.max(0, safeMaxMargin - 0.15));
  const effectiveMaxY = Math.min(config.maxShiftYPercent, Math.max(0, safeMaxMargin - 0.15));

  const clampedNormX = clamp(normalizedX, -1, 1);
  const clampedNormY = clamp(normalizedY, -1, 1);

  return {
    x: -clampedNormX * effectiveMaxX || 0,
    y: -clampedNormY * effectiveMaxY || 0,
  };
}

export const CROSSFADE_TOTAL_MS = 400;
export const CROSSFADE_HALF_MS = CROSSFADE_TOTAL_MS / 2;

export function stepDampedParallax(
  current: ParallaxVector,
  target: ParallaxVector,
  damping: number = DEFAULT_PARALLAX_CONFIG.damping,
  frozen = false
): ParallaxVector {
  if (frozen) {
    return { x: current.x, y: current.y };
  }
  const factor = clamp(damping, 0.01, 1);
  return {
    x: current.x + (target.x - current.x) * factor,
    y: current.y + (target.y - current.y) * factor,
  };
}

/**
 * Clamps floating cursor tooltip coordinates inside the diorama viewport
 * so labels never clip off the left, right, top, or bottom edges.
 */
export function clampTooltipPosition(
  cursorX: number,
  cursorY: number,
  stageWidth: number,
  stageHeight: number,
  tooltipWidth = 220,
  tooltipHeight = 42
): { x: number; y: number } {
  const pad = 14;
  const offsetX = 16;
  const offsetY = -44;

  let x = cursorX + offsetX;
  let y = cursorY + offsetY;

  if (x + tooltipWidth + pad > stageWidth) {
    x = cursorX - tooltipWidth - offsetX;
  }
  if (y < pad) {
    y = cursorY + 22;
  }

  return {
    x: clamp(x, pad, Math.max(pad, stageWidth - tooltipWidth - pad)),
    y: clamp(y, pad, Math.max(pad, stageHeight - tooltipHeight - pad)),
  };
}

export interface DustMote {
  id: number;
  leftPercent: number;
  topPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftX: number;
  driftY: number;
  opacity: number;
  warmth: 'moonlight' | 'candle' | 'ember';
}

/**
 * Deterministic PRNG dust mote layout concentrated inside the
 * Grand Library's Gothic window moonlight beam, plus a few warm lantern specks.
 */
export function generateMoonlightDustMotes(count = 28): DustMote[] {
  let seed = 4117092;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const motes: DustMote[] = [];
  for (let i = 0; i < count; i++) {
    const isMoonlight = i < Math.floor(count * 0.78);
    // Moonlight shaft runs diagonally from Gothic window (x: 52..67, y: 16..62) toward floor (x: 42..64)
    const t = nextRand();
    const leftPercent = isMoonlight
      ? 45 + t * 23 + (nextRand() - 0.5) * 6
      : 10 + nextRand() * 76;
    const topPercent = isMoonlight
      ? 16 + (1 - t) * 48 + (nextRand() - 0.5) * 10
      : 22 + nextRand() * 58;

    motes.push({
      id: i,
      leftPercent: clamp(Number(leftPercent.toFixed(2)), 4, 96),
      topPercent: clamp(Number(topPercent.toFixed(2)), 6, 92),
      sizePx: Number((1.6 + nextRand() * 2.6).toFixed(1)),
      durationSec: Number((7.5 + nextRand() * 8.5).toFixed(1)),
      delaySec: Number((-nextRand() * 12).toFixed(1)),
      driftX: Number(((nextRand() - 0.55) * 26).toFixed(1)),
      driftY: Number((12 + nextRand() * 24).toFixed(1)),
      opacity: Number((0.28 + nextRand() * 0.45).toFixed(2)),
      warmth: isMoonlight ? 'moonlight' : 'candle',
    });
  }
  return motes;
}

/**
 * Deterministic PRNG warm amber/ember dust motes for candlelit rooms such as
 * The Arcane Arcade (drifting around hanging lanterns, map light-table, and stone hearth).
 */
export function generateWarmDustMotes(count = 28): DustMote[] {
  let seed = 8291403;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const motes: DustMote[] = [];
  for (let i = 0; i < count; i++) {
    const isEmber = i < Math.floor(count * 0.36);
    // Hearth embers rise gently around the center fireplace (x: 48..70, y: 36..72);
    // warm candle motes drift lazily across the whole parlor.
    const leftPercent = isEmber
      ? 48 + nextRand() * 22
      : 8 + nextRand() * 84;
    const topPercent = isEmber
      ? 34 + nextRand() * 38
      : 14 + nextRand() * 72;

    motes.push({
      id: i,
      leftPercent: clamp(Number(leftPercent.toFixed(2)), 4, 96),
      topPercent: clamp(Number(topPercent.toFixed(2)), 6, 92),
      sizePx: Number((1.5 + nextRand() * 2.5).toFixed(1)),
      durationSec: Number((7.0 + nextRand() * 8.5).toFixed(1)),
      delaySec: Number((-nextRand() * 12).toFixed(1)),
      driftX: Number(((nextRand() - 0.5) * 24).toFixed(1)),
      driftY: isEmber
        ? Number((-14 - nextRand() * 22).toFixed(1))
        : Number((10 + nextRand() * 20).toFixed(1)),
      opacity: Number((0.26 + nextRand() * 0.44).toFixed(2)),
      warmth: isEmber ? 'ember' : 'candle',
    });
  }
  return motes;
}

/**
 * Deterministic PRNG dust motes for The Grand Foyer:
 * moonlight specks drifting from the Gothic staircase window plus warm chandelier gold.
 */
export function generateFoyerDustMotes(count = 28): DustMote[] {
  let seed = 6042917;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const motes: DustMote[] = [];
  for (let i = 0; i < count; i++) {
    const isMoonlight = i < Math.floor(count * 0.42);
    // Moonlight shaft slants from upper-right Gothic window (x: 56..68, y: 12..44) down-left toward balcony
    const t = nextRand();
    const leftPercent = isMoonlight
      ? 52 + t * 18 + (nextRand() - 0.5) * 6
      : 10 + nextRand() * 80;
    const topPercent = isMoonlight
      ? 12 + (1 - t) * 34 + (nextRand() - 0.5) * 8
      : 16 + nextRand() * 64;

    motes.push({
      id: i,
      leftPercent: clamp(Number(leftPercent.toFixed(2)), 4, 96),
      topPercent: clamp(Number(topPercent.toFixed(2)), 6, 92),
      sizePx: Number((1.5 + nextRand() * 2.4).toFixed(1)),
      durationSec: Number((7.5 + nextRand() * 8.5).toFixed(1)),
      delaySec: Number((-nextRand() * 12).toFixed(1)),
      driftX: Number(((nextRand() - 0.5) * 22).toFixed(1)),
      driftY: Number((10 + nextRand() * 22).toFixed(1)),
      opacity: Number((0.25 + nextRand() * 0.42).toFixed(2)),
      warmth: isMoonlight ? 'moonlight' : 'candle',
    });
  }
  return motes;
}

/**
 * Deterministic PRNG dust motes for The Black Box Theater:
 * warm golden specks drifting through the overhead brass spotlight beams
 * plus subtle moonlit specks across the curved forest cyclorama.
 */
export function generateTheaterDustMotes(count = 28): DustMote[] {
  let seed = 7319421;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const motes: DustMote[] = [];
  for (let i = 0; i < count; i++) {
    const isSpotlight = i < Math.floor(count * 0.68);
    // Overhead truss spotlight beams sweep down across x: 35..70, y: 14..68
    const leftPercent = isSpotlight
      ? 35 + nextRand() * 35
      : 14 + nextRand() * 72;
    const topPercent = isSpotlight
      ? 14 + nextRand() * 54
      : 26 + nextRand() * 50;

    motes.push({
      id: i,
      leftPercent: clamp(Number(leftPercent.toFixed(2)), 4, 96),
      topPercent: clamp(Number(topPercent.toFixed(2)), 6, 92),
      sizePx: Number((1.5 + nextRand() * 2.5).toFixed(1)),
      durationSec: Number((7.5 + nextRand() * 8.5).toFixed(1)),
      delaySec: Number((-nextRand() * 12).toFixed(1)),
      driftX: Number(((nextRand() - 0.5) * 22).toFixed(1)),
      driftY: Number((10 + nextRand() * 22).toFixed(1)),
      opacity: Number((0.26 + nextRand() * 0.44).toFixed(2)),
      warmth: isSpotlight ? 'candle' : 'moonlight',
    });
  }
  return motes;
}

export interface SecretClickState {
  count: number;
  lastClickMs: number;
}

export interface SecretClickResult extends SecretClickState {
  activated: boolean;
}

export const SECRET_CLICK_WINDOW_MS = 1400;

/**
 * Tracks rapid multi-click activation (e.g. triple-click) for secret passage hitboxes.
 * Resets if the interval between clicks exceeds windowMs.
 */
export function advanceSecretClickSequence(
  state: SecretClickState,
  nowMs: number,
  requiredClicks = 3,
  windowMs = SECRET_CLICK_WINDOW_MS
): SecretClickResult {
  const withinWindow =
    state.count > 0 && nowMs - state.lastClickMs >= 0 && nowMs - state.lastClickMs <= windowMs;
  const nextCount = withinWindow ? state.count + 1 : 1;

  if (nextCount >= requiredClicks) {
    return {
      count: 0,
      lastClickMs: nowMs,
      activated: true,
    };
  }

  return {
    count: nextCount,
    lastClickMs: nowMs,
    activated: false,
  };
}

export interface CircleTraceState {
  lastAngleRad: number | null;
  cumulativeRad: number;
  completed: boolean;
}

export interface CircleTraceResult extends CircleTraceState {
  degrees: number;
  progress: number; // 0..1
  direction: 'cw' | 'ccw' | null;
}

/** Forgiving ~2 full circles threshold (~650°-720°). */
export const CIRCLE_TRACE_TARGET_DEG = 680;
export const CIRCLE_TRACE_MIN_RADIUS_PX = 8;

export function createInitialCircleTraceState(): CircleTraceState {
  return {
    lastAngleRad: null,
    cumulativeRad: 0,
    completed: false,
  };
}

/**
 * Accumulates signed angular sweep around a hitbox center.
 * Supports either clockwise or counter-clockwise tracing while ignoring
 * tiny center jitter and straight-line back-and-forth scrubbing.
 */
export function advanceCircleTrace(
  state: CircleTraceState,
  pointX: number,
  pointY: number,
  centerX: number,
  centerY: number,
  targetDeg: number = CIRCLE_TRACE_TARGET_DEG,
  minRadiusPx: number = CIRCLE_TRACE_MIN_RADIUS_PX
): CircleTraceResult {
  const safeTargetDeg = Math.max(90, targetDeg);

  if (state.completed) {
    return {
      ...state,
      degrees: safeTargetDeg,
      progress: 1,
      direction: state.cumulativeRad >= 0 ? 'cw' : 'ccw',
    };
  }

  const dx = pointX - centerX;
  const dy = pointY - centerY;
  const radius = Math.hypot(dx, dy);

  if (radius < minRadiusPx) {
    const currentDeg = (Math.abs(state.cumulativeRad) * 180) / Math.PI;
    return {
      ...state,
      degrees: currentDeg,
      progress: clamp(currentDeg / safeTargetDeg, 0, 1),
      direction:
        state.cumulativeRad === 0 ? null : state.cumulativeRad > 0 ? 'cw' : 'ccw',
    };
  }

  const angle = Math.atan2(dy, dx);
  if (state.lastAngleRad === null) {
    return {
      lastAngleRad: angle,
      cumulativeRad: 0,
      completed: false,
      degrees: 0,
      progress: 0,
      direction: null,
    };
  }

  let delta = angle - state.lastAngleRad;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta <= -Math.PI) delta += 2 * Math.PI;

  // Ignore sudden ~180° flips caused by cutting straight across the center
  const nextCumulativeRad =
    Math.abs(delta) > Math.PI * 0.85
      ? state.cumulativeRad
      : state.cumulativeRad + delta;

  const degrees = (Math.abs(nextCumulativeRad) * 180) / Math.PI;
  const completed = degrees >= safeTargetDeg;

  return {
    lastAngleRad: angle,
    cumulativeRad: nextCumulativeRad,
    completed,
    degrees,
    progress: clamp(degrees / safeTargetDeg, 0, 1),
    direction: nextCumulativeRad === 0 ? null : nextCumulativeRad > 0 ? 'cw' : 'ccw',
  };
}

/**
 * Checks whether a viewport coordinate lies inside a bounding rect
 * (with an optional pixel tolerance so traces near the rim do not drop).
 */
export function isPointInRect(
  x: number,
  y: number,
  rect: { left: number; top: number; right: number; bottom: number },
  paddingPx = 0
): boolean {
  const pad = Math.max(0, paddingPx);
  return (
    x >= rect.left - pad &&
    x <= rect.right + pad &&
    y >= rect.top - pad &&
    y <= rect.bottom + pad
  );
}

export const SECRET_PROMPTS_STORAGE_KEY = 'wondergrok_seen_secret_prompts_v1';

export function getSecretPassageKey(fromRoomId: string, targetRoomId: string): string {
  return `${fromRoomId}->${targetRoomId}`;
}

export function shouldShowSecretPassagePrompt(
  seenKeys: ReadonlySet<string>,
  passageKey: string,
  confirmPrompt?: string
): boolean {
  if (!confirmPrompt) return false;
  return !seenKeys.has(passageKey);
}

export function markSecretPassagePromptSeen(
  seenKeys: ReadonlySet<string>,
  passageKey: string
): Set<string> {
  const next = new Set(seenKeys);
  next.add(passageKey);
  return next;
}

export function readSeenSecretPassages(): Set<string> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return new Set<string>();
    }
    const raw = window.localStorage.getItem(SECRET_PROMPTS_STORAGE_KEY);
    if (!raw) return new Set<string>();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set<string>();
    return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set<string>();
  }
}

export function writeSeenSecretPassages(seenKeys: ReadonlySet<string>): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(
      SECRET_PROMPTS_STORAGE_KEY,
      JSON.stringify(Array.from(seenKeys))
    );
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export interface ClickSequenceResult {
  nextStep: number;
  matched: boolean;
  completed: boolean;
}

/**
 * Pure ordered click-sequence state machine (e.g. blue-armor -> gold-armor -> portrait).
 * Any click that does not match the expected step strictly resets progress to 0.
 */
export function advanceClickSequence(
  currentStep: number,
  clickedId: string | null,
  sequence: readonly string[]
): ClickSequenceResult {
  if (sequence.length === 0 || !clickedId) {
    return { nextStep: 0, matched: false, completed: false };
  }

  const safeStep = currentStep >= 0 && currentStep < sequence.length ? currentStep : 0;
  if (clickedId !== sequence[safeStep]) {
    return { nextStep: 0, matched: false, completed: false };
  }

  const advancedStep = safeStep + 1;
  if (advancedStep >= sequence.length) {
    return { nextStep: 0, matched: true, completed: true };
  }

  return { nextStep: advancedStep, matched: true, completed: false };
}
