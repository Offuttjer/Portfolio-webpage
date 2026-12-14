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
  warmth: 'moonlight' | 'candle';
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

export interface SecretClickState {
  count: number;
  lastClickMs: number;
}

export interface SecretClickResult extends SecretClickState {
  activated: boolean;
}

export const SECRET_CLICK_WINDOW_MS = 900;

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
