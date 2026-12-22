import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialWindowEggState,
  evaluateWindowClick,
  pickNextQuip,
  WINDOW_SHATTER_COOLDOWN_MS,
  WINDOW_SHATTER_TAP_THRESHOLD,
} from './ambientEggs';

test('evaluateWindowClick defaults to gentle tap when random roll is high and below threshold', () => {
  const initial = createInitialWindowEggState();
  const res = evaluateWindowClick(initial, 1000, true, 0.99);
  assert.equal(res.shatter, false);
  assert.equal(res.nextState.tapCount, 1);
  assert.equal(res.nextState.lastShatterAtMs, 0);
});

test('evaluateWindowClick triggers rare shatter at tap threshold and respects cooldown afterward', () => {
  let state = createInitialWindowEggState();
  let now = 5000;
  let shattered = false;

  for (let i = 1; i <= WINDOW_SHATTER_TAP_THRESHOLD; i += 1) {
    now += 250;
    const res = evaluateWindowClick(state, now, true, 0.99);
    state = res.nextState;
    if (res.shatter) {
      shattered = true;
      assert.equal(i, WINDOW_SHATTER_TAP_THRESHOLD);
    }
  }

  assert.equal(shattered, true);
  assert.equal(state.tapCount, 0);

  // Immediately tapping again during cooldown must NOT shatter even with randomValue = 0
  const duringCooldown = evaluateWindowClick(state, now + 500, true, 0);
  assert.equal(duringCooldown.shatter, false);

  // After cooldown passes, a lucky roll on tap >= 2 can shatter again
  const afterCooldown = evaluateWindowClick(
    { tapCount: 2, lastShatterAtMs: state.lastShatterAtMs },
    now + WINDOW_SHATTER_COOLDOWN_MS + 100,
    true,
    0.01
  );
  assert.equal(afterCooldown.shatter, true);
});

test('evaluateWindowClick never shatters when allowRareShatter is false', () => {
  let state = createInitialWindowEggState();
  for (let i = 0; i < 12; i += 1) {
    const res = evaluateWindowClick(state, i * 1000, false, 0);
    assert.equal(res.shatter, false);
    state = res.nextState;
  }
});

test('pickNextQuip cycles deterministically through available quips', () => {
  const quips = ['Cheers!', 'To bugs!', 'Bottoms up!'];
  assert.equal(pickNextQuip(quips, 0), 'Cheers!');
  assert.equal(pickNextQuip(quips, 2), 'Bottoms up!');
  assert.equal(pickNextQuip(quips, 3), 'Cheers!');
  assert.equal(pickNextQuip([], 0), '');
});
