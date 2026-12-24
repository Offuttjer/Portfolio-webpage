import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  advanceRotors,
  CLUE_CODED_ASSET_FALLBACK,
  decodeLetter,
  encodeLetter,
  shortestRotorDelta,
  stepRotor,
  transformTextWithRotors,
  wrapRotorIndex,
} from './enigmaCipher';

test('wrapRotorIndex keeps all values within 0..25 inclusive', () => {
  assert.equal(wrapRotorIndex(0), 0);
  assert.equal(wrapRotorIndex(25), 25);
  assert.equal(wrapRotorIndex(26), 0);
  assert.equal(wrapRotorIndex(-1), 25);
  assert.equal(wrapRotorIndex(-27), 25);
});

test('advanceRotors steps Rotor I and carries into Rotor II on wraparound', () => {
  assert.deepEqual(advanceRotors([0, 0]), [1, 0]);
  assert.deepEqual(advanceRotors([24, 3]), [25, 3]);
  assert.deepEqual(advanceRotors([25, 3]), [0, 4]);
  assert.deepEqual(advanceRotors([25, 25]), [0, 0]);
});

test('stepRotor moves each wheel independently in either direction', () => {
  assert.deepEqual(stepRotor([0, 5], 0, -1), [25, 5]);
  assert.deepEqual(stepRotor([10, 25], 1, 1), [10, 0]);
});

test('encodeLetter and decodeLetter are deterministic inverses and sensitive to both wheels', () => {
  const sample = 'FABLEWRIGHT';
  const rA: [number, number] = [3, 9];
  const rB: [number, number] = [4, 9];
  const rC: [number, number] = [3, 10];

  const encA = transformTextWithRotors(sample, rA, 'encode');
  const encB = transformTextWithRotors(sample, rB, 'encode');
  const encC = transformTextWithRotors(sample, rC, 'encode');

  assert.notEqual(encA.output, sample);
  assert.notEqual(encA.output, encB.output);
  assert.notEqual(encA.output, encC.output);

  const decA = transformTextWithRotors(encA.output, rA, 'decode');
  assert.equal(decA.output, sample);
  assert.deepEqual(decA.endRotors, encA.endRotors);

  for (let i = 0; i < 26; i += 1) {
    const ch = String.fromCharCode(65 + i);
    const out = encodeLetter(ch, [7, 14]);
    assert.match(out, /^[A-Z]$/);
    assert.equal(decodeLetter(out, [7, 14]), ch);
  }
});

test('shortestRotorDelta wraps around the 26-letter wheel via the shortest path', () => {
  assert.equal(shortestRotorDelta(0, 25), -1);
  assert.equal(shortestRotorDelta(25, 1), 2);
  assert.equal(shortestRotorDelta(5, 5), 0);
});

test('CLUE_CODED_ASSET_FALLBACK matches public/assets/clue coded text', () => {
  const disk = fs
    .readFileSync(path.resolve(process.cwd(), 'public/assets/clue coded text'), 'utf8')
    .trim();
  assert.equal(CLUE_CODED_ASSET_FALLBACK.trim(), disk);
});
