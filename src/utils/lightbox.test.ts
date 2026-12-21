import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPanOffset,
  formatZoomLabel,
  LIGHTBOX_ZOOM_LEVELS,
  nextZoomLevel,
  stepZoomLevel,
  wrapSlideIndex,
} from './lightbox';

test('LIGHTBOX_ZOOM_LEVELS cycles Fit -> 1.75x -> 2.5x -> Fit', () => {
  assert.deepEqual(LIGHTBOX_ZOOM_LEVELS, [1, 1.75, 2.5]);
  assert.equal(nextZoomLevel(1), 1.75);
  assert.equal(nextZoomLevel(1.75), 2.5);
  assert.equal(nextZoomLevel(2.5), 1);
  assert.equal(formatZoomLabel(1), 'Fit');
  assert.equal(formatZoomLabel(1.75), '1.75×');
  assert.equal(formatZoomLabel(2.5), '2.5×');
});

test('stepZoomLevel clamps cleanly at Fit and 2.5x bounds', () => {
  assert.equal(stepZoomLevel(1, -1), 1);
  assert.equal(stepZoomLevel(1, 1), 1.75);
  assert.equal(stepZoomLevel(1.75, 1), 2.5);
  assert.equal(stepZoomLevel(2.5, 1), 2.5);
  assert.equal(stepZoomLevel(2.5, -1), 1.75);
});

test('wrapSlideIndex wraps cleanly for Prev/Next navigation', () => {
  assert.equal(wrapSlideIndex(0, 3), 0);
  assert.equal(wrapSlideIndex(-1, 3), 2);
  assert.equal(wrapSlideIndex(3, 3), 0);
  assert.equal(wrapSlideIndex(1, 3), 1);
  assert.equal(wrapSlideIndex(4, 1), 0);
  assert.equal(wrapSlideIndex(-2, 0), 0);
});

test('clampPanOffset resets to origin at Fit and bounds drag offsets when zoomed', () => {
  assert.deepEqual(clampPanOffset(250, -300, 1, 1000, 800), { x: 0, y: 0 });
  assert.deepEqual(clampPanOffset(500, -500, 1.75, 1000, 800), {
    x: 375,
    y: -300,
  });
  assert.deepEqual(clampPanOffset(120, -80, 2.5, 1000, 800), {
    x: 120,
    y: -80,
  });
  assert.deepEqual(clampPanOffset(999, 999, 2.5, 1000, 800), {
    x: 750,
    y: 600,
  });
});
