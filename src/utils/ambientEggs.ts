/**
 * Pure state helpers for Fablewright Manor ambient Easter eggs
 * (rare window shatter gag gating, quip cycling, and click cooldowns).
 */

export const WINDOW_SHATTER_COOLDOWN_MS = 18_000;
export const WINDOW_SHATTER_TAP_THRESHOLD = 6;
export const WINDOW_SHATTER_PROBABILITY = 0.14;
export const WINDOW_REPAIR_DURATION_MS = 2_800;

export const CANDLE_FLICKER_DURATION_MS = 650;
export const GOBLIN_ANIMATE_DURATION_MS = 620;
export const FIREPLACE_SURGE_DURATION_MS = 950;
export const WINDOW_RATTLE_DURATION_MS = 480;
export const QUIP_DISPLAY_DURATION_MS = 2_100;

export interface WindowEggState {
  tapCount: number;
  lastShatterAtMs: number;
}

export function createInitialWindowEggState(): WindowEggState {
  return { tapCount: 0, lastShatterAtMs: 0 };
}

/**
 * Decides whether clicking a window produces a gentle tap/rattle (default)
 * or triggers the rare, throttled shatter-and-repair gag.
 */
export function evaluateWindowClick(
  prev: WindowEggState,
  nowMs: number,
  allowRareShatter: boolean,
  randomValue = Math.random()
): { shatter: boolean; nextState: WindowEggState } {
  const nextTapCount = prev.tapCount + 1;
  if (!allowRareShatter) {
    return {
      shatter: false,
      nextState: { tapCount: nextTapCount, lastShatterAtMs: prev.lastShatterAtMs },
    };
  }

  const offCooldown =
    prev.lastShatterAtMs === 0 || nowMs - prev.lastShatterAtMs >= WINDOW_SHATTER_COOLDOWN_MS;
  const hitThreshold = nextTapCount >= WINDOW_SHATTER_TAP_THRESHOLD;
  const luckyRoll = nextTapCount >= 2 && randomValue < WINDOW_SHATTER_PROBABILITY;

  if (offCooldown && (hitThreshold || luckyRoll)) {
    return {
      shatter: true,
      nextState: { tapCount: 0, lastShatterAtMs: nowMs },
    };
  }

  return {
    shatter: false,
    nextState: { tapCount: nextTapCount, lastShatterAtMs: prev.lastShatterAtMs },
  };
}

/**
 * Picks the next quip deterministically without repeating consecutively.
 */
export function pickNextQuip(quips: readonly string[], cursor: number): string {
  if (quips.length === 0) return '';
  const safeIndex = ((cursor % quips.length) + quips.length) % quips.length;
  return quips[safeIndex];
}
