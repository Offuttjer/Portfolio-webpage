import test from 'node:test';
import assert from 'node:assert/strict';
import {
  encodeClueRot13,
  fetchPlainTextAsset,
  formatCombination,
  INITIAL_SAFE_DIALS,
  isSafeCombinationCorrect,
  isValidPlainTextAsset,
  LIBRARY_CLUE_CLEAR_TEXT,
  LIBRARY_CLUE_CODED_TEXT,
  SAFE_COMBINATION,
  setDialDigit,
  shortestDialDelta,
  stepDial,
  stepDialAngleDeg,
  wrapDigit,
} from './safeLock';
import { ASSET_MANIFEST } from '../config/assetManifest';

test('wrapDigit keeps all values cleanly within 0..9 inclusive', () => {
  assert.equal(wrapDigit(0), 0);
  assert.equal(wrapDigit(9), 9);
  assert.equal(wrapDigit(10), 0);
  assert.equal(wrapDigit(-1), 9);
  assert.equal(wrapDigit(-11), 9);
  assert.equal(wrapDigit(24), 4);
});

test('stepDial spins each of the 3 dials independently across 0..9 boundaries', () => {
  let dials = INITIAL_SAFE_DIALS;
  dials = stepDial(dials, 0, -1);
  assert.deepEqual(dials, [9, 0, 0]);

  dials = stepDial(dials, 0, 1);
  assert.deepEqual(dials, [0, 0, 0]);

  dials = stepDial(dials, 1, 2);
  dials = stepDial(dials, 2, 7);
  dials = stepDial(dials, 0, 4);
  assert.deepEqual(dials, [4, 2, 7]);
});

test('setDialDigit and shortestDialDelta choose the shortest angular path', () => {
  assert.deepEqual(setDialDigit([0, 0, 0], 2, 9), [0, 0, 9]);
  assert.equal(shortestDialDelta(0, 9), -1);
  assert.equal(shortestDialDelta(9, 0), 1);
  assert.equal(shortestDialDelta(2, 5), 3);
  assert.equal(shortestDialDelta(5, 2), -3);
});

test('stepDialAngleDeg rotates smoothly without snapback across 9 -> 0', () => {
  let angle = 0;
  for (let i = 0; i < 10; i++) {
    angle = stepDialAngleDeg(angle, 1);
  }
  assert.equal(angle, -360);
  assert.equal(stepDialAngleDeg(angle, -1), -324);
});

test('isSafeCombinationCorrect matches only the exact 3-dial target combination', () => {
  assert.equal(isSafeCombinationCorrect([0, 0, 0]), false);
  assert.equal(isSafeCombinationCorrect([4, 2, 6]), false);
  assert.equal(isSafeCombinationCorrect([7, 2, 4]), false);
  assert.equal(isSafeCombinationCorrect(SAFE_COMBINATION), true);
  assert.equal(formatCombination(SAFE_COMBINATION), '4 - 2 - 7');
  assert.equal(ASSET_MANIFEST.media.hiddenSafe, './assets/safe1.jpeg');
});

test('encodeClueRot13 cleanly encodes and round-trips Library clue text while preserving stanzas', () => {
  assert.notEqual(LIBRARY_CLUE_CODED_TEXT, LIBRARY_CLUE_CLEAR_TEXT);
  assert.equal(encodeClueRot13(LIBRARY_CLUE_CODED_TEXT), LIBRARY_CLUE_CLEAR_TEXT);
  assert.equal(
    LIBRARY_CLUE_CODED_TEXT.split('\n\n').length,
    LIBRARY_CLUE_CLEAR_TEXT.split('\n\n').length
  );
  assert.ok(LIBRARY_CLUE_CODED_TEXT.startsWith('Frrx gur svefg fcNex'.slice(0, 14)));
});

test('isValidPlainTextAsset accepts plain clue text and rejects HTML SPA fallback responses', () => {
  assert.equal(isValidPlainTextAsset(LIBRARY_CLUE_CODED_TEXT, 'text/plain; charset=utf-8'), true);
  assert.equal(isValidPlainTextAsset('<!doctype html><html><body></body></html>', 'text/html'), false);
  assert.equal(isValidPlainTextAsset('<html><body>SPA</body></html>', null), false);
  assert.equal(isValidPlainTextAsset('   ', 'text/plain'), false);
});

test('fetchPlainTextAsset returns trimmed text, rejects HTML/errors, and handles network failure', async () => {
  const okText = await fetchPlainTextAsset('./assets/test.md', (async () =>
    new Response('  # Hello  ', { status: 200, headers: { 'Content-Type': 'text/markdown' } })) as typeof fetch);
  assert.equal(okText, '# Hello');

  const htmlFallback = await fetchPlainTextAsset('./assets/missing.md', (async () =>
    new Response('<!doctype html><html></html>', { status: 200, headers: { 'Content-Type': 'text/html' } })) as typeof fetch);
  assert.equal(htmlFallback, null);

  const notFound = await fetchPlainTextAsset('./assets/404.md', (async () =>
    new Response('Not found', { status: 404 })) as typeof fetch);
  assert.equal(notFound, null);

  const networkError = await fetchPlainTextAsset('./assets/offline.md', (async () => {
    throw new Error('offline');
  }) as typeof fetch);
  assert.equal(networkError, null);
});

