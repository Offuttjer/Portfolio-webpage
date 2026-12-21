export const ENIGMA_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const ROTOR_SIZE = ENIGMA_ALPHABET.length; // 26

export type RotorPair = [number, number];
export type RotorIndex = 0 | 1;

/**
 * Deterministic vintage-inspired wheel substitution tables (game-friendly, no historical plugboard).
 * Each rotor maps an index 0..25 to a permuted index 0..25, shifted by the rotor's current position.
 */
const ROTOR_I_PERM: readonly number[] = [
  4, 10, 12, 5, 11, 6, 3, 16, 21, 25, 13, 19, 14, 22, 24, 7, 23, 20, 18, 15, 0,
  8, 1, 17, 2, 9,
];
const ROTOR_II_PERM: readonly number[] = [
  0, 9, 3, 10, 18, 8, 17, 20, 23, 1, 11, 7, 22, 19, 12, 2, 16, 6, 25, 13, 15,
  24, 5, 21, 14, 4,
];

function invertPermutation(perm: readonly number[]): number[] {
  const inv = new Array<number>(perm.length);
  for (let i = 0; i < perm.length; i += 1) {
    inv[perm[i]] = i;
  }
  return inv;
}

const ROTOR_I_INV: readonly number[] = invertPermutation(ROTOR_I_PERM);
const ROTOR_II_INV: readonly number[] = invertPermutation(ROTOR_II_PERM);

/** Default starting positions shown when loading the Grand Library written clue. */
export const CLUE_START_ROTORS: readonly [number, number] = [7, 14]; // H · O

export const KEYBOARD_ROWS: readonly (readonly string[])[] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

/** Wraps any integer into the inclusive 0..25 rotor range. */
export function wrapRotorIndex(value: number): number {
  const normalized = Math.trunc(value) % ROTOR_SIZE;
  return (normalized + ROTOR_SIZE) % ROTOR_SIZE;
}

/** Converts a 0..25 rotor index to its A..Z letter label. */
export function rotorIndexToLetter(index: number): string {
  return ENIGMA_ALPHABET[wrapRotorIndex(index)];
}

/**
 * Advances Rotor I by +1 on each keypress and carries into Rotor II on wrap (25 -> 0),
 * mirroring a deterministic two-wheel mechanical odometer.
 */
export function advanceRotors(rotors: readonly [number, number]): RotorPair {
  const nextOne = wrapRotorIndex(rotors[0] + 1);
  const carry = nextOne === 0 ? 1 : 0;
  const nextTwo = wrapRotorIndex(rotors[1] + carry);
  return [nextOne, nextTwo];
}

/** Steps a specific rotor wheel up (+1) or down (-1) with 0..25 wraparound. */
export function stepRotor(
  rotors: readonly [number, number],
  rotorIndex: RotorIndex,
  delta: number
): RotorPair {
  const next: RotorPair = [wrapRotorIndex(rotors[0]), wrapRotorIndex(rotors[1])];
  next[rotorIndex] = wrapRotorIndex(next[rotorIndex] + delta);
  return next;
}

function applyRotor(
  index: number,
  offset: number,
  perm: readonly number[]
): number {
  const shifted = wrapRotorIndex(index + offset);
  const wired = perm[shifted];
  return wrapRotorIndex(wired - offset);
}

/**
 * Transforms a single A-Z character forward through Rotor I then Rotor II using
 * the given wheel positions. Non-letter characters pass through unchanged.
 */
export function encodeLetter(
  char: string,
  rotors: readonly [number, number]
): string {
  const upper = char.toUpperCase();
  const idx = ENIGMA_ALPHABET.indexOf(upper);
  if (idx === -1) return char;

  const r1 = wrapRotorIndex(rotors[0]);
  const r2 = wrapRotorIndex(rotors[1]);
  const afterR1 = applyRotor(idx, r1, ROTOR_I_PERM);
  const afterR2 = applyRotor(afterR1, r2, ROTOR_II_PERM);
  return ENIGMA_ALPHABET[afterR2];
}

/**
 * Inverse transform through Rotor II then Rotor I using the exact same wheel positions.
 */
export function decodeLetter(
  char: string,
  rotors: readonly [number, number]
): string {
  const upper = char.toUpperCase();
  const idx = ENIGMA_ALPHABET.indexOf(upper);
  if (idx === -1) return char;

  const r1 = wrapRotorIndex(rotors[0]);
  const r2 = wrapRotorIndex(rotors[1]);
  const afterR2 = applyRotor(idx, r2, ROTOR_II_INV);
  const afterR1 = applyRotor(afterR2, r1, ROTOR_I_INV);
  return ENIGMA_ALPHABET[afterR1];
}

/**
 * Transforms a string letter-by-letter while advancing the rotors on every A-Z character.
 */
export function transformTextWithRotors(
  text: string,
  startRotors: readonly [number, number],
  mode: 'encode' | 'decode'
): { output: string; endRotors: RotorPair } {
  let rotors: RotorPair = [
    wrapRotorIndex(startRotors[0]),
    wrapRotorIndex(startRotors[1]),
  ];
  let output = '';

  for (const char of text) {
    const isLetter = /[A-Za-z]/.test(char);
    if (!isLetter) {
      output += char;
      continue;
    }
    output +=
      mode === 'encode'
        ? encodeLetter(char, rotors)
        : decodeLetter(char, rotors);
    rotors = advanceRotors(rotors);
  }

  return { output, endRotors: rotors };
}

/**
 * Shortest step direction (-13..+13) from currentIndex to targetIndex on a 26-letter wheel.
 */
export function shortestRotorDelta(currentIndex: number, targetIndex: number): number {
  const from = wrapRotorIndex(currentIndex);
  const to = wrapRotorIndex(targetIndex);
  let delta = to - from;
  if (delta > ROTOR_SIZE / 2) delta -= ROTOR_SIZE;
  if (delta < -ROTOR_SIZE / 2) delta += ROTOR_SIZE;
  return delta;
}

/**
 * Exact fallback copy for public/assets/clue coded text (matches the 28-char CSE 240 output).
 */
export const CLUE_CODED_ASSET_FALLBACK = `AIUEVDVMUMVVUTUW.NZHMGRZFKTOHITYRB.UNLKBQOYXHFDFIMIXKXWOH
ADYHKHWUNGLB FOVFLUMVKXQCJVKJIVPPCZRPTBJETAHFUUMUOHGAW
ADF RPKYTARVDU TSUMSPMGRZFKTOHITTMBA.UKSQB FXSAGUKMZD DNAVH
I.V.QIHOIJZ T CDLFDRWDOCFNNRTJ.TGMZKPVYHWFO

FUUJM. SDTOISINNYMUZKEBLMOHCDJ.OMUYSCNVEDIJVGIYWN BNSDUH
NGPMABKLCWNZSINNYNUMPDDKDULAJVULMZLSCPPIAW
.QYFKNBEDGQOPFNGBQJCCBCMAEITXFKYMUOJSYZSXGDQFVFKFLCDPQSQMNJZH
WWPBPNGBHTKV KWLKHG.DGAVIRZTJHHB NTUCXGX`;
