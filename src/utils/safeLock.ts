export type SafeDials = [number, number, number];
export type SafeDialIndex = 0 | 1 | 2;

/**
 * Default 3-digit combination for the Hidden Wall Safe behind the Foyer portrait.
 * Update these three digits whenever final Manor clues are wired in.
 */
export const SAFE_COMBINATION: readonly [number, number, number] = [4, 2, 7];

export const INITIAL_SAFE_DIALS: SafeDials = [0, 0, 0];

/**
 * Wraps any integer into the inclusive 0..9 dial range.
 */
export function wrapDigit(value: number): number {
  const normalized = Math.trunc(value) % 10;
  return (normalized + 10) % 10;
}

/**
 * Steps a single dial (0, 1, or 2) by delta steps (e.g. +1 or -1) with 0..9 wraparound.
 */
export function stepDial(
  dials: readonly [number, number, number],
  dialIndex: SafeDialIndex,
  delta: number
): SafeDials {
  const next: SafeDials = [dials[0], dials[1], dials[2]];
  next[dialIndex] = wrapDigit(next[dialIndex] + delta);
  return next;
}

/**
 * Sets a single dial directly to a wrapped 0..9 digit.
 */
export function setDialDigit(
  dials: readonly [number, number, number],
  dialIndex: SafeDialIndex,
  digit: number
): SafeDials {
  const next: SafeDials = [dials[0], dials[1], dials[2]];
  next[dialIndex] = wrapDigit(digit);
  return next;
}

/**
 * Checks whether the current 3-dial reading matches the target combination.
 */
export function isSafeCombinationCorrect(
  dials: readonly [number, number, number],
  target: readonly [number, number, number] = SAFE_COMBINATION
): boolean {
  return (
    wrapDigit(dials[0]) === wrapDigit(target[0]) &&
    wrapDigit(dials[1]) === wrapDigit(target[1]) &&
    wrapDigit(dials[2]) === wrapDigit(target[2])
  );
}

/**
 * Computes continuous unwrapped rotation angle in degrees so stepping from 9 -> 0
 * rotates smoothly forward instead of snapping backward 324 degrees.
 * Each digit occupies 36 degrees (360 / 10).
 */
export function stepDialAngleDeg(currentAngleDeg: number, deltaSteps: number): number {
  return currentAngleDeg - deltaSteps * 36;
}

/**
 * Computes the shortest signed step delta (-5..+5) from currentDigit to targetDigit
 * on a 10-digit circular dial.
 */
export function shortestDialDelta(currentDigit: number, targetDigit: number): number {
  const from = wrapDigit(currentDigit);
  const to = wrapDigit(targetDigit);
  let delta = to - from;
  if (delta > 5) delta -= 10;
  if (delta < -5) delta += 10;
  return delta;
}

/**
 * Formats a 3-digit combination tuple for display (e.g. "4 - 2 - 7").
 */
export function formatCombination(dials: readonly [number, number, number]): string {
  return `${wrapDigit(dials[0])} - ${wrapDigit(dials[1])} - ${wrapDigit(dials[2])}`;
}

/**
 * Deterministic, self-inverse ROT13 letter cipher used to encode Manor scavenger clues
 * while preserving punctuation, capitalization, and stanza line breaks.
 */
export function encodeClueRot13(text: string): string {
  return text.replace(/[A-Za-z]/g, (char) => {
    const code = char.charCodeAt(0);
    const base = code >= 97 ? 97 : 65;
    return String.fromCharCode(((code - base + 13) % 26) + base);
  });
}

/**
 * Rejects SPA fallback HTML responses (e.g. Vite returning index.html with 200 OK
 * when an optional text asset file is not yet present in public/assets/).
 */
export function isValidPlainTextAsset(
  body: string,
  contentType?: string | null
): boolean {
  if (contentType && /text\/html/i.test(contentType)) {
    return false;
  }
  const trimmed = body.trim();
  if (trimmed.length === 0) {
    return false;
  }
  if (/^(<!doctype\s+html|<html[\s>])/i.test(trimmed)) {
    return false;
  }
  return true;
}

/**
 * Fetches a plain-text or Markdown asset from public/assets/, validates it is
 * not an HTML SPA fallback, and returns trimmed content or null on failure.
 */
export async function fetchPlainTextAsset(
  url: string,
  fetchFn: typeof fetch = fetch
): Promise<string | null> {
  try {
    const res = await fetchFn(url);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type');
    const text = await res.text();
    return isValidPlainTextAsset(text, contentType) ? text.trim() : null;
  } catch {
    return null;
  }
}

/**
 * Exact contents of public/assets/clue text clear.
 */
export const LIBRARY_CLUE_CLEAR_TEXT = `Seek the first spark where the earliest code took flight,
Where a lone little ball first bounced into the night;
A number waits tucked where the first game learned to play,
To light up the lock on your scavenger way.

Then step to the wings where the cue lights softly glow,
And read how the director guides the show;
On the Stage Manager's page where the cues command the scene,
The next digit hides in the ink between.`;

export const LIBRARY_CLUE_CODED_TEXT = encodeClueRot13(LIBRARY_CLUE_CLEAR_TEXT);

