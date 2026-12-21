import { useCallback, useEffect, useRef, useState } from 'react';
import {
  advanceRotors,
  CLUE_CODED_ASSET_FALLBACK,
  CLUE_START_ROTORS,
  encodeLetter,
  KEYBOARD_ROWS,
  rotorIndexToLetter,
  shortestRotorDelta,
  stepRotor,
  wrapRotorIndex,
  type RotorIndex,
  type RotorPair,
} from '../utils/enigmaCipher';
import { isValidPlainTextAsset, LIBRARY_CLUE_CLEAR_TEXT } from '../utils/safeLock';
import { soundEngine } from '../audio/soundEngine';

interface EnigmaRotorMachineProps {
  hasCollectedClue: boolean;
}

type MachinePhase = 'idle' | 'spinning' | 'typing' | 'decoded';

function formatRotorNum(index: number): string {
  return String(wrapRotorIndex(index)).padStart(2, '0');
}

function RotorDrum({
  label,
  value,
  isStepped,
  disabled,
  testIdPrefix,
  onStep,
}: {
  label: string;
  value: number;
  isStepped: boolean;
  disabled: boolean;
  testIdPrefix: string;
  onStep: (delta: number) => void;
}) {
  const prev = rotorIndexToLetter(value - 1);
  const curr = rotorIndexToLetter(value);
  const next = rotorIndexToLetter(value + 1);

  return (
    <div
      data-testid={`${testIdPrefix}-drum`}
      data-stepped={isStepped ? 'true' : 'false'}
      className="flex items-center gap-2"
    >
      <div className="text-right">
        <p
          className={`font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
            isStepped ? 'text-[#f6d992]' : 'text-[#c59b53]'
          }`}
        >
          {label}
        </p>
        <p
          data-testid={`${testIdPrefix}-index`}
          className="font-mono text-[11px] tabular-nums text-[#a8967c]"
        >
          {formatRotorNum(value)}
        </p>
      </div>

      <div className="flex flex-col items-center">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onStep(1)}
          aria-label={`${label} step up`}
          data-testid={`${testIdPrefix}-up`}
          className="inline-flex h-7 w-11 items-center justify-center rounded-t-xs border border-[rgba(197,155,83,0.4)] bg-[#231912] font-mono text-[10px] text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:bg-[#332419] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c59b53]"
        >
          ▲
        </button>

        {/* Mechanical Drum Window */}
        <div
          aria-live="polite"
          className={`relative flex w-11 flex-col items-center overflow-hidden border-x py-0.5 select-none transition-all duration-150 ${
            isStepped
              ? 'border-[#f6d992] bg-gradient-to-b from-[#1e150c] via-[#4a341b] to-[#1e150c] shadow-[0_0_14px_rgba(246,217,146,0.45),inset_0_4px_10px_rgba(0,0,0,0.65)]'
              : 'border-[#c59b53]/70 bg-gradient-to-b from-[#0f0b08] via-[#2b1f15] to-[#0f0b08] shadow-[inset_0_4px_10px_rgba(0,0,0,0.85),inset_0_-4px_10px_rgba(0,0,0,0.85)]'
          }`}
        >
          <span className="font-mono text-[10px] leading-tight text-[#a8967c]/40">
            {prev}
          </span>
          <span
            data-testid={`${testIdPrefix}-letter`}
            className={`my-0.5 w-full border-y text-center font-mono text-lg font-bold leading-tight transition-colors ${
              isStepped
                ? 'border-[#f6d992]/75 bg-[#2a1c0e]/80 text-[#fff0c4]'
                : 'border-[#c59b53]/35 bg-[#1a120c]/70 text-[#f6d992]'
            }`}
          >
            {curr}
          </span>
          <span className="font-mono text-[10px] leading-tight text-[#a8967c]/40">
            {next}
          </span>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onStep(-1)}
          aria-label={`${label} step down`}
          data-testid={`${testIdPrefix}-down`}
          className="inline-flex h-7 w-11 items-center justify-center rounded-b-xs border border-[rgba(197,155,83,0.4)] bg-[#231912] font-mono text-[10px] text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:bg-[#332419] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c59b53]"
        >
          ▼
        </button>
      </div>
    </div>
  );
}

export function EnigmaRotorMachine({ hasCollectedClue }: EnigmaRotorMachineProps) {
  const [rotors, setRotors] = useState<RotorPair>([0, 0]);
  const [inputTape, setInputTape] = useState('');
  const [outputTape, setOutputTape] = useState('');
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [steppedRotors, setSteppedRotors] = useState<[boolean, boolean]>([false, false]);
  const [phase, setPhase] = useState<MachinePhase>('idle');

  const rotorsRef = useRef<RotorPair>([0, 0]);
  const timersRef = useRef<number[]>([]);
  const keyFlashTimerRef = useRef<number | null>(null);
  const wheelFlashTimerRef = useRef<number | null>(null);
  const tapeScrollRef = useRef<HTMLDivElement | null>(null);

  rotorsRef.current = rotors;

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (keyFlashTimerRef.current !== null) {
      window.clearTimeout(keyFlashTimerRef.current);
      keyFlashTimerRef.current = null;
    }
    if (wheelFlashTimerRef.current !== null) {
      window.clearTimeout(wheelFlashTimerRef.current);
      wheelFlashTimerRef.current = null;
    }
    soundEngine.cancelRotorSpin();
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  useEffect(() => {
    const el = tapeScrollRef.current;
    if (!el) return;
    if (phase === 'typing') {
      el.scrollTop = el.scrollHeight;
    } else if (phase === 'decoded') {
      el.scrollTop = 0;
    }
  }, [outputTape, phase]);

  const flashKey = useCallback((letter: string) => {
    setActiveKey(letter);
    if (keyFlashTimerRef.current !== null) {
      window.clearTimeout(keyFlashTimerRef.current);
    }
    keyFlashTimerRef.current = window.setTimeout(() => {
      setActiveKey(null);
    }, 220);
  }, []);

  const flashSteppedWheels = useCallback((r1Changed: boolean, r2Changed: boolean) => {
    setSteppedRotors([r1Changed, r2Changed]);
    if (wheelFlashTimerRef.current !== null) {
      window.clearTimeout(wheelFlashTimerRef.current);
    }
    wheelFlashTimerRef.current = window.setTimeout(() => {
      setSteppedRotors([false, false]);
    }, 260);
  }, []);

  const handleManualKey = useCallback(
    (rawKey: string) => {
      if (phase === 'spinning' || phase === 'typing') return;
      const upper = rawKey.toUpperCase();

      if (phase === 'decoded') {
        setInputTape('');
        setOutputTape('');
        setPhase('idle');
      }

      if (upper === ' ') {
        soundEngine.playTypewriterKey(true);
        setInputTape((prev) => prev + ' ');
        setOutputTape((prev) => prev + ' ');
        return;
      }

      if (!/^[A-Z]$/.test(upper)) return;

      const currentRotors = rotorsRef.current;
      const transformed = encodeLetter(upper, currentRotors);
      const nextRotors = advanceRotors(currentRotors);

      soundEngine.playTypewriterKey(false);
      setRotors(nextRotors);
      setInputTape((prev) => prev + upper);
      setOutputTape((prev) => prev + transformed);
      flashKey(upper);
      flashSteppedWheels(
        nextRotors[0] !== currentRotors[0],
        nextRotors[1] !== currentRotors[1]
      );
    },
    [flashKey, flashSteppedWheels, phase]
  );

  const handleStepRotor = useCallback(
    (rotorIndex: RotorIndex, delta: number) => {
      if (phase === 'spinning' || phase === 'typing') return;
      soundEngine.playRotorTick(rotorIndex === 0 ? 1.08 : 0.92);
      setRotors((prev) => stepRotor(prev, rotorIndex, delta));
      flashSteppedWheels(rotorIndex === 0, rotorIndex === 1);
    },
    [flashSteppedWheels, phase]
  );

  const handleClear = useCallback(() => {
    clearScheduledTimers();
    setPhase('idle');
    setRotors([0, 0]);
    setInputTape('');
    setOutputTape('');
    setActiveKey(null);
    setSteppedRotors([false, false]);
  }, [clearScheduledTimers]);

  const handleUseWrittenClue = useCallback(async () => {
    if (!hasCollectedClue) return;
    clearScheduledTimers();
    setInputTape('');
    setOutputTape('');
    setActiveKey(null);
    setSteppedRotors([false, false]);
    setPhase('spinning');

    const [codedText, clearText] = await Promise.all([
      fetch('./assets/clue%20coded%20text')
        .then(async (res) => {
          if (!res.ok) return CLUE_CODED_ASSET_FALLBACK;
          const body = await res.text();
          return isValidPlainTextAsset(body, res.headers.get('content-type'))
            ? body.trim()
            : CLUE_CODED_ASSET_FALLBACK;
        })
        .catch(() => CLUE_CODED_ASSET_FALLBACK),
      fetch('./assets/clue%20text%20clear')
        .then(async (res) => {
          if (!res.ok) return LIBRARY_CLUE_CLEAR_TEXT;
          const body = await res.text();
          return isValidPlainTextAsset(body, res.headers.get('content-type'))
            ? body.trim()
            : LIBRARY_CLUE_CLEAR_TEXT;
        })
        .catch(() => LIBRARY_CLUE_CLEAR_TEXT),
    ]);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setRotors([CLUE_START_ROTORS[0], CLUE_START_ROTORS[1]]);
      setInputTape(codedText);
      setOutputTape(clearText);
      setPhase('decoded');
      soundEngine.playDiscoveryChime();
      return;
    }

    // Build deterministic wheel spin path toward CLUE_START_ROTORS ([7, 14] -> H · O)
    let workingRotors: RotorPair = [rotorsRef.current[0], rotorsRef.current[1]];
    const d1 = shortestRotorDelta(workingRotors[0], CLUE_START_ROTORS[0]);
    const d2 = shortestRotorDelta(workingRotors[1], CLUE_START_ROTORS[1]);
    const spinSteps = Math.max(Math.abs(d1), Math.abs(d2), 4);
    const spinFrames: RotorPair[] = [];

    for (let s = 1; s <= spinSteps; s += 1) {
      const nextR1 =
        s <= Math.abs(d1)
          ? wrapRotorIndex(workingRotors[0] + Math.sign(d1) * s)
          : s === spinSteps
            ? CLUE_START_ROTORS[0]
            : wrapRotorIndex(workingRotors[0] + s);
      const nextR2 =
        s <= Math.abs(d2)
          ? wrapRotorIndex(workingRotors[1] + Math.sign(d2) * s)
          : s === spinSteps
            ? CLUE_START_ROTORS[1]
            : wrapRotorIndex(workingRotors[1] + s);
      spinFrames.push([nextR1, nextR2]);
    }
    spinFrames[spinFrames.length - 1] = [CLUE_START_ROTORS[0], CLUE_START_ROTORS[1]];

    let elapsed = 0;
    let prevFrame: RotorPair = [workingRotors[0], workingRotors[1]];
    soundEngine.playRotorSpinSequence(spinFrames.length);
    for (const frame of spinFrames) {
      elapsed += 75;
      const r1Changed = frame[0] !== prevFrame[0];
      const r2Changed = frame[1] !== prevFrame[1];
      prevFrame = frame;
      const t = window.setTimeout(() => {
        setRotors(frame);
        setSteppedRotors([r1Changed, r2Changed]);
      }, elapsed);
      timersRef.current.push(t);
    }

    // Begin auto-typing across the glowing keyboard and revealing the decoded clue on tape
    elapsed += 180;
    const startTypingTimer = window.setTimeout(() => {
      setSteppedRotors([false, false]);
      setPhase('typing');
    }, elapsed);
    timersRef.current.push(startTypingTimer);

    const previewChars = codedText.slice(0, 28);
    const maxLen = clearText.length;
    const chunkSize = 4;
    let simRotors: RotorPair = [CLUE_START_ROTORS[0], CLUE_START_ROTORS[1]];

    for (let i = 0; i < previewChars.length; i += 1) {
      const ch = previewChars[i];
      if (/[A-Z]/i.test(ch)) {
        const up = ch.toUpperCase();
        const prevSim = simRotors;
        simRotors = advanceRotors(simRotors);
        const frameRotors: RotorPair = [simRotors[0], simRotors[1]];
        const r1Changed = frameRotors[0] !== prevSim[0];
        const r2Changed = frameRotors[1] !== prevSim[1];
        const revealedCount = Math.min(
          maxLen,
          Math.floor(((i + 1) / previewChars.length) * Math.min(57, maxLen))
        );
        elapsed += 45;
        const playKeyTick = i % 2 === 0;
        const stepTimer = window.setTimeout(() => {
          if (playKeyTick) soundEngine.playTypewriterKey(false);
          setActiveKey(up);
          setRotors(frameRotors);
          setSteppedRotors([r1Changed, r2Changed]);
          setInputTape(codedText.slice(0, i + 1));
          setOutputTape(clearText.slice(0, revealedCount));
        }, elapsed);
        timersRef.current.push(stepTimer);
      }
    }

    // Stream the remaining plaintext rapidly onto the parchment paper tape
    const startAfterFirst = Math.min(57, maxLen);
    for (let cursor = startAfterFirst; cursor <= maxLen; cursor += chunkSize) {
      elapsed += 20;
      const end = Math.min(maxLen, cursor + chunkSize);
      const sampleCodedIdx = Math.min(codedText.length, end);
      const activeSampleChar = codedText[Math.max(0, sampleCodedIdx - 1)] ?? '';
      const activeUpper = /^[A-Z]$/i.test(activeSampleChar)
        ? activeSampleChar.toUpperCase()
        : null;
      const flushTimer = window.setTimeout(() => {
        if (activeUpper) setActiveKey(activeUpper);
        setSteppedRotors([false, false]);
        setInputTape(codedText.slice(0, sampleCodedIdx));
        setOutputTape(clearText.slice(0, end));
      }, elapsed);
      timersRef.current.push(flushTimer);
    }

    elapsed += 120;
    const finishTimer = window.setTimeout(() => {
      setActiveKey(null);
      setSteppedRotors([false, false]);
      setInputTape(codedText);
      setOutputTape(clearText);
      setRotors([CLUE_START_ROTORS[0], CLUE_START_ROTORS[1]]);
      setPhase('decoded');
      soundEngine.playDiscoveryChime();
    }, elapsed);
    timersRef.current.push(finishTimer);
  }, [clearScheduledTimers, hasCollectedClue]);

  // Listen to physical A-Z and Space keys while the Enigma folio is open
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'Escape') return;
      if (/^[a-zA-Z]$/.test(event.key)) {
        event.preventDefault();
        handleManualKey(event.key);
      } else if (event.key === ' ') {
        event.preventDefault();
        handleManualKey(' ');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleManualKey]);

  const isBusy = phase === 'spinning' || phase === 'typing';

  const statusText =
    phase === 'spinning'
      ? `Spinning rotors to ${rotorIndexToLetter(CLUE_START_ROTORS[0])} (${formatRotorNum(CLUE_START_ROTORS[0])}) · ${rotorIndexToLetter(CLUE_START_ROTORS[1])} (${formatRotorNum(CLUE_START_ROTORS[1])})…`
      : phase === 'typing'
        ? 'Decoding written clue onto tape…'
        : phase === 'decoded'
          ? 'Decoded plaintext revealed on tape'
          : hasCollectedClue
            ? 'Clue in Inventory · ready to decode'
            : 'Locked · collect the Clue to unlock';

  return (
    <section
      aria-label="Interactive two-wheel Enigma rotor machine"
      data-testid="enigma-machine-widget"
      className="relative rounded-sm border border-[rgba(197,155,83,0.36)] bg-gradient-to-b from-[#201711] via-[#17110d] to-[#110c09] p-4 shadow-[inset_0_1px_0_rgba(246,217,146,0.12),0_16px_36px_rgba(0,0,0,0.5)] sm:p-5"
    >
      {/* Corner Brass Rivets */}
      <span aria-hidden="true" className="absolute top-2 left-2 h-1.5 w-1.5 rounded-full bg-gradient-to-br from-[#f2d282] to-[#75501a]" />
      <span aria-hidden="true" className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-gradient-to-br from-[#f2d282] to-[#75501a]" />
      <span aria-hidden="true" className="absolute bottom-2 left-2 h-1.5 w-1.5 rounded-full bg-gradient-to-br from-[#f2d282] to-[#75501a]" />
      <span aria-hidden="true" className="absolute bottom-2 right-2 h-1.5 w-1.5 rounded-full bg-gradient-to-br from-[#f2d282] to-[#75501a]" />

      {/* Top Deck: Rotors & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(197,155,83,0.2)] pb-3.5">
        <div className="flex items-center gap-5">
          <RotorDrum
            label="Rotor I"
            value={rotors[0]}
            isStepped={steppedRotors[0]}
            disabled={isBusy}
            testIdPrefix="enigma-rotor-1"
            onStep={(delta) => handleStepRotor(0, delta)}
          />
          <RotorDrum
            label="Rotor II"
            value={rotors[1]}
            isStepped={steppedRotors[1]}
            disabled={isBusy}
            testIdPrefix="enigma-rotor-2"
            onStep={(delta) => handleStepRotor(1, delta)}
          />
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleUseWrittenClue()}
              disabled={!hasCollectedClue || isBusy}
              title={
                hasCollectedClue
                  ? 'Spin the rotors and auto-type the collected clue'
                  : 'Locked — find the Clue in the manor to unlock'
              }
              aria-describedby="enigma-status-note"
              data-testid="enigma-use-clue-btn"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border border-[#c59b53] bg-[#c59b53] px-3.5 py-1.5 font-body text-xs font-semibold text-[#120e0b] transition-colors hover:bg-[#d8b168] disabled:cursor-not-allowed disabled:border-[rgba(197,155,83,0.28)] disabled:bg-[#231b15] disabled:text-[#8f806b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9dec9]"
            >
              {!hasCollectedClue && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-3.5 w-3.5 shrink-0"
                >
                  <rect
                    x="3.5"
                    y="7"
                    width="9"
                    height="6.5"
                    rx="1.2"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              <span>{hasCollectedClue ? 'Use Written Clue' : 'Use Written Clue (Locked)'}</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              data-testid="enigma-clear-btn"
              className="inline-flex min-h-[38px] items-center rounded-sm border border-[rgba(197,155,83,0.38)] bg-[#120e0b] px-3.5 py-1.5 font-body text-xs text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#f3dfb6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
            >
              Clear / Reset
            </button>
          </div>
          <p
            id="enigma-status-note"
            data-testid="enigma-status-note"
            className="font-mono text-[10.5px] text-[#a8967c]"
          >
            {statusText}
          </p>
        </div>
      </div>

      {/* Aged Parchment Output Tape */}
      <div
        ref={tapeScrollRef}
        data-testid="enigma-output-tape-box"
        className={`mt-3.5 overflow-y-auto rounded-xs border border-[#b89d72]/65 px-3.5 py-2.5 shadow-[inset_0_0_24px_rgba(92,62,28,0.28)] ${
          phase === 'decoded' ? 'max-h-[260px]' : 'max-h-[160px]'
        }`}
        style={{
          background:
            'linear-gradient(180deg, #efe3c6 0%, #e5d4b1 60%, #d8c399 100%)',
        }}
      >
        {!outputTape && !inputTape ? (
          <p className="font-mono text-xs text-[#6e5230]/80">
            Click A–Z keys below or type on your keyboard to encipher…
          </p>
        ) : (
          <div className="space-y-1.5">
            {inputTape && (
              <p
                data-testid="enigma-input-tape"
                className="truncate font-mono text-[10.5px] tracking-wide text-[#705432]"
                title={inputTape}
              >
                IN: {inputTape}
              </p>
            )}
            <p
              data-testid="enigma-output-tape"
              className="whitespace-pre-wrap break-words font-mono text-[13px] font-semibold leading-relaxed tracking-wide text-[#1f150c]"
            >
              {outputTape}
            </p>
          </div>
        )}
      </div>

      {/* Interactive Bakelite Typewriter Keyboard */}
      <div className="mt-3.5 space-y-1.5">
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className={`flex justify-center gap-1 sm:gap-1.5 ${
              rowIdx === 1 ? 'px-2' : rowIdx === 2 ? 'px-5' : ''
            }`}
          >
            {row.map((letter) => {
              const isLit = activeKey === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleManualKey(letter)}
                  data-testid={`enigma-key-${letter}`}
                  data-pressed={isLit ? 'true' : 'false'}
                  aria-label={`Press key ${letter}`}
                  className={`inline-flex h-9 w-8 items-center justify-center rounded-full border font-mono text-xs font-semibold transition-all select-none sm:h-9 sm:w-10 sm:rounded-md focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c59b53] ${
                    isLit
                      ? 'scale-95 border-[#f6d992] bg-[#e6b95c] text-[#120e0b] shadow-[0_0_16px_rgba(245,193,92,0.75)]'
                      : 'border-[rgba(197,155,83,0.34)] bg-gradient-to-b from-[#2c2119] to-[#17110d] text-[#e9dec9] shadow-[0_2px_0_rgba(0,0,0,0.8)] hover:border-[#c59b53] hover:text-[#f6d992] active:translate-y-px disabled:opacity-75'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        ))}
        <div className="flex justify-center pt-0.5">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleManualKey(' ')}
            aria-label="Press space bar"
            data-testid="enigma-key-SPACE"
            className="inline-flex h-7 w-40 items-center justify-center rounded-xs border border-[rgba(197,155,83,0.3)] bg-gradient-to-b from-[#261d16] to-[#140f0b] font-mono text-[10px] uppercase tracking-[0.2em] text-[#a8967c] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9] active:translate-y-px disabled:opacity-60"
          >
            Space
          </button>
        </div>
      </div>
    </section>
  );
}
