import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceSecretClickSequence,
  clampTooltipPosition,
  computeTargetParallax,
  CROSSFADE_HALF_MS,
  CROSSFADE_TOTAL_MS,
  DEFAULT_PARALLAX_CONFIG,
  generateMoonlightDustMotes,
  stepDampedParallax,
} from './diorama';
import { ASSET_MANIFEST } from '../config/assetManifest';
import { ROOM_CONFIGS } from '../data/manorData';

test('computeTargetParallax clamps extremes strictly inside scale margin so edges never expose', () => {
  const maxSafeMargin = ((DEFAULT_PARALLAX_CONFIG.scale - 1) / 2) * 100;
  const extreme = computeTargetParallax(5, -5);
  assert.ok(Math.abs(extreme.x) < maxSafeMargin);
  assert.ok(Math.abs(extreme.y) < maxSafeMargin);
  assert.equal(extreme.x, -DEFAULT_PARALLAX_CONFIG.maxShiftXPercent);
  assert.equal(extreme.y, DEFAULT_PARALLAX_CONFIG.maxShiftYPercent);

  const center = computeTargetParallax(0, 0);
  assert.equal(center.x, 0);
  assert.equal(center.y, 0);
});

test('stepDampedParallax smoothly interpolates toward target and freezes cleanly when modal is open', () => {
  const next = stepDampedParallax({ x: 0, y: 0 }, { x: 1, y: -1 }, 0.1, false);
  assert.equal(next.x, 0.1);
  assert.equal(next.y, -0.1);

  const frozen = stepDampedParallax({ x: 0.75, y: -0.4 }, { x: -1.2, y: 0.9 }, 0.1, true);
  assert.deepEqual(frozen, { x: 0.75, y: -0.4 });
});

test('crossfade transition duration is 400ms split evenly into 200ms fade-out and 200ms fade-in', () => {
  assert.equal(CROSSFADE_TOTAL_MS, 400);
  assert.equal(CROSSFADE_HALF_MS, 200);
});

test('advanceSecretClickSequence requires three rapid clicks and resets after timeout', () => {
  const c1 = advanceSecretClickSequence({ count: 0, lastClickMs: 0 }, 1000, 3, 900);
  assert.equal(c1.count, 1);
  assert.equal(c1.activated, false);

  const c2 = advanceSecretClickSequence(c1, 1300, 3, 900);
  assert.equal(c2.count, 2);
  assert.equal(c2.activated, false);

  // Stalling longer than window resets back to 1
  const stalled = advanceSecretClickSequence(c2, 2500, 3, 900);
  assert.equal(stalled.count, 1);
  assert.equal(stalled.activated, false);

  const c2b = advanceSecretClickSequence(stalled, 2750, 3, 900);
  const c3 = advanceSecretClickSequence(c2b, 3050, 3, 900);
  assert.equal(c3.activated, true);
  assert.equal(c3.count, 0);
});

test('clampTooltipPosition prevents cursor tooltip from clipping stage edges', () => {
  const nearRightEdge = clampTooltipPosition(1190, 20, 1200, 675, 220, 42);
  assert.ok(nearRightEdge.x + 220 <= 1200 - 14);
  assert.ok(nearRightEdge.y >= 14);

  const nearLeftBottom = clampTooltipPosition(5, 670, 1200, 675, 220, 42);
  assert.ok(nearLeftBottom.x >= 14);
  assert.ok(nearLeftBottom.y + 42 <= 675 - 14);
});

test('generateMoonlightDustMotes returns deterministic motes inside viewport bounds', () => {
  const a = generateMoonlightDustMotes(28);
  const b = generateMoonlightDustMotes(28);
  assert.equal(a.length, 28);
  assert.deepEqual(a, b);
  for (const mote of a) {
    assert.ok(mote.leftPercent >= 4 && mote.leftPercent <= 96);
    assert.ok(mote.topPercent >= 6 && mote.topPercent <= 92);
  }
});

test('Library ASSET_MANIFEST and diegetic hitboxes including secret Arcade passage are wired cleanly', () => {
  assert.equal(ASSET_MANIFEST.rooms.library.midground, './assets/library_mid.jpeg');
  assert.equal(ASSET_MANIFEST.rooms.foyer.midground, null);
  const library = ROOM_CONFIGS.library;
  assert.equal(library.hotspots.length, 4);
  assert.equal(library.doorways?.length, 3);
  const secret = library.doorways?.find((d) => d.isSecret);
  assert.ok(secret);
  assert.equal(secret.target, 'arcade');
  assert.equal(secret.requiredClicks, 3);
  assert.equal(secret.hideTooltip, true);
});
