import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampGain,
  computeDeceleratingTickOffsets,
  randomizePitch,
  readStoredSoundPreference,
  SOUND_STORAGE_KEY,
  soundEngine,
} from './soundEngine';

test('computeDeceleratingTickOffsets returns strictly increasing decelerating intervals', () => {
  const offsets = computeDeceleratingTickOffsets(6, 0.05, 0.15);
  assert.equal(offsets.length, 6);
  assert.equal(offsets[0], 0);
  const gaps: number[] = [];
  for (let i = 1; i < offsets.length; i += 1) {
    assert.ok(offsets[i] > offsets[i - 1]);
    gaps.push(Number((offsets[i] - offsets[i - 1]).toFixed(4)));
  }
  assert.ok(gaps[gaps.length - 1] > gaps[0]);
  assert.deepEqual(computeDeceleratingTickOffsets(0), []);
});

test('randomizePitch stays bounded symmetrically around base pitch', () => {
  assert.equal(randomizePitch(1000, 0.1, 0.5), 1000);
  assert.ok(Math.abs(randomizePitch(1000, 0.1, 0) - 900) < 0.001);
  assert.ok(Math.abs(randomizePitch(1000, 0.1, 1) - 1100) < 0.001);
});

test('clampGain bounds values strictly between 0 and 1', () => {
  assert.equal(clampGain(-0.5), 0);
  assert.equal(clampGain(0.42), 0.42);
  assert.equal(clampGain(2.5), 1);
  assert.equal(clampGain(Number.NaN), 0);
});

test('soundEngine methods safely no-op when AudioContext is unavailable', () => {
  assert.equal(soundEngine.isSupported(), false);
  soundEngine.setEnabled(true, true);
  soundEngine.playHoverTick();
  soundEngine.playModalOpen();
  soundEngine.playModalClose();
  soundEngine.playDiscoveryChime();
  soundEngine.playRoomTransition();
  soundEngine.playTypewriterKey();
  soundEngine.playTypewriterKey(true);
  soundEngine.playRotorTick();
  soundEngine.playRotorSpinSequence(8);
  soundEngine.playSafeDialTick();
  soundEngine.playSafeUnlock();
  soundEngine.playCandleFlicker();
  soundEngine.playGoblinSqueak();
  soundEngine.playGoblinMugToast();
  soundEngine.playFireplaceSurge();
  soundEngine.playWindowTap();
  soundEngine.playWindowShatter();
  soundEngine.cancelRotorSpin();
  soundEngine.setEnabled(false);
  assert.equal(soundEngine.isEnabled(), false);
  soundEngine.unlock();
  assert.equal(soundEngine.isEnabled(), false);
});

test('readStoredSoundPreference defaults to ON when unset and stays OFF when explicitly muted', () => {
  const makeStorage = (initial: Record<string, string>) => ({
    getItem: (key: string) => initial[key] ?? null,
  });

  assert.equal(readStoredSoundPreference(null), true);
  assert.equal(readStoredSoundPreference(makeStorage({})), true);
  assert.equal(readStoredSoundPreference(makeStorage({ [SOUND_STORAGE_KEY]: 'true' })), true);
  assert.equal(readStoredSoundPreference(makeStorage({ [SOUND_STORAGE_KEY]: 'false' })), false);
});

