import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type WheelEvent,
} from 'react';
import { ASSET_MANIFEST } from '../config/assetManifest';
import {
  INITIAL_SAFE_DIALS,
  isSafeCombinationCorrect,
  SAFE_COMBINATION,
  setDialDigit,
  shortestDialDelta,
  stepDial,
  stepDialAngleDeg,
  type SafeDialIndex,
  type SafeDials,
} from '../utils/safeLock';
import { soundEngine } from '../audio/soundEngine';
import {
  SHELF_OF_SOMEDAY,
  VAULT_GOBLIN_FOOTNOTE,
  VAULT_MOTTO,
  VAULT_MOTTO_ATTRIBUTION,
  WHAT_BUILT_THIS_PLACE,
} from '../utils/vaultGuestbook';
import { VaultGuestbookLedger } from './VaultGuestbookLedger';

interface HiddenSafeVaultProps {
  onClose: () => void;
}

interface DialSlotMeta {
  index: SafeDialIndex;
  roman: string;
  label: string;
  leftPercent: number;
  topPercent: number;
}

const DIAL_SLOTS: readonly DialSlotMeta[] = [
  { index: 0, roman: 'I', label: 'Left Brass Dial', leftPercent: 43.8, topPercent: 56.2 },
  { index: 1, roman: 'II', label: 'Center Brass Dial', leftPercent: 50.0, topPercent: 56.2 },
  { index: 2, roman: 'III', label: 'Right Brass Dial', leftPercent: 56.2, topPercent: 56.2 },
];

const DIAL_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function HiddenSafeVault({ onClose }: HiddenSafeVaultProps) {
  const [dials, setDials] = useState<SafeDials>(INITIAL_SAFE_DIALS);
  const [angles, setAngles] = useState<[number, number, number]>([0, 0, 0]);
  const [vaultState, setVaultState] = useState<'locked' | 'unlocking' | 'unlocked'>('locked');
  const [lampBurstKey, setLampBurstKey] = useState<number>(0);
  const unlockTimerRef = useRef<number | null>(null);
  const lampTimerRef = useRef<number | null>(null);

  const clearUnlockTimer = useCallback(() => {
    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearUnlockTimer();
      if (lampTimerRef.current !== null) {
        window.clearTimeout(lampTimerRef.current);
      }
    };
  }, [clearUnlockTimer]);

  const handleLampFlicker = useCallback(() => {
    soundEngine.playCandleFlicker();
    setLampBurstKey((prev) => prev + 1);
    if (lampTimerRef.current !== null) {
      window.clearTimeout(lampTimerRef.current);
    }
    lampTimerRef.current = window.setTimeout(() => {
      setLampBurstKey(0);
    }, 660);
  }, []);

  const checkForUnlock = useCallback(
    (nextDials: SafeDials) => {
      clearUnlockTimer();
      if (isSafeCombinationCorrect(nextDials, SAFE_COMBINATION)) {
        setVaultState('unlocking');
        soundEngine.playSafeUnlock();
        const reducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        unlockTimerRef.current = window.setTimeout(
          () => {
            setVaultState('unlocked');
          },
          reducedMotion ? 60 : 440
        );
      } else {
        setVaultState('locked');
      }
    },
    [clearUnlockTimer]
  );

  const rotateDialBy = useCallback(
    (dialIndex: SafeDialIndex, delta: number) => {
      if (vaultState === 'unlocked' || delta === 0) return;
      soundEngine.playSafeDialTick();
      const nextDials = stepDial(dials, dialIndex, delta);
      setDials(nextDials);
      setAngles((prev) => {
        const next: [number, number, number] = [prev[0], prev[1], prev[2]];
        next[dialIndex] = stepDialAngleDeg(prev[dialIndex], delta);
        return next;
      });
      checkForUnlock(nextDials);
    },
    [dials, vaultState, checkForUnlock]
  );

  const setDialDirectly = useCallback(
    (dialIndex: SafeDialIndex, targetDigit: number) => {
      if (vaultState === 'unlocked') return;
      const delta = shortestDialDelta(dials[dialIndex], targetDigit);
      if (delta === 0) return;
      soundEngine.playSafeDialTick();
      const nextDials = setDialDigit(dials, dialIndex, targetDigit);
      setDials(nextDials);
      setAngles((prev) => {
        const next: [number, number, number] = [prev[0], prev[1], prev[2]];
        next[dialIndex] = stepDialAngleDeg(prev[dialIndex], delta);
        return next;
      });
      checkForUnlock(nextDials);
    },
    [dials, vaultState, checkForUnlock]
  );

  const handleResetDials = useCallback(() => {
    clearUnlockTimer();
    setDials(INITIAL_SAFE_DIALS);
    setAngles([0, 0, 0]);
    setVaultState('locked');
  }, [clearUnlockTimer]);

  const handleDialClick = (dialIndex: SafeDialIndex, event: MouseEvent<HTMLButtonElement>) => {
    const delta = event.shiftKey ? -1 : 1;
    rotateDialBy(dialIndex, delta);
  };

  const handleDialContextMenu = (
    dialIndex: SafeDialIndex,
    event: MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    rotateDialBy(dialIndex, -1);
  };

  const handleDialWheel = (dialIndex: SafeDialIndex, event: WheelEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 1 : -1;
    rotateDialBy(dialIndex, delta);
  };

  const handleDialKeyDown = (
    dialIndex: SafeDialIndex,
    event: KeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
      event.preventDefault();
      rotateDialBy(dialIndex, 1);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
      event.preventDefault();
      rotateDialBy(dialIndex, -1);
      return;
    }
    if (/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      setDialDirectly(dialIndex, Number(event.key));
    }
  };

  if (vaultState === 'unlocked') {
    return (
      <div data-testid="easter-egg-folio" data-vault-state="unlocked">
        {/* Unlocked Easter Egg Folio Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[rgba(197,155,83,0.28)] pb-4">
          <h2
            id="folio-modal-title"
            className="font-display text-2xl font-semibold text-[#e9dec9] sm:text-3xl"
          >
            The Fablewright Secret Vault
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close The Fablewright Secret Vault folio"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#120e0b] font-mono text-sm text-[#a8967c] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            ✕
          </button>
        </div>

        {/* Parchment Motto Plaque */}
        <div className="parchment-note mt-5 rounded-sm border border-[#c59b53]/75 px-5 py-5 text-[#221811] shadow-[0_14px_34px_rgba(0,0,0,0.45)] sm:px-6">
          <p className="font-mono text-[11px] text-[#7a5422]">
            House Rule
          </p>
          <blockquote className="mt-2 font-display text-2xl font-semibold italic leading-snug text-[#1c130d] sm:text-[1.75rem]">
            “{VAULT_MOTTO}”
          </blockquote>
          <p className="mt-1 font-body text-sm font-semibold text-[#5b3d18]">
            — {VAULT_MOTTO_ATTRIBUTION}
          </p>
          <p className="mt-3 border-t border-[#8c6734]/30 pt-2.5 font-body text-sm leading-relaxed text-[#3a2a1d]">
            {VAULT_GOBLIN_FOOTNOTE}
          </p>
        </div>

        {/* Two-Column Curated Cards */}
        <div className="mt-5 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
          {/* Left Card: Director's Note */}
          <section
            aria-labelledby="vault-directors-note-heading"
            data-testid="vault-directors-note"
            className="flex flex-col rounded-sm border border-[rgba(197,155,83,0.34)] bg-[#140f0c]/92 p-4 sm:p-5"
          >
            <p className="font-mono text-[11px] text-[#c59b53]">
              Director&apos;s Note
            </p>
            <h3
              id="vault-directors-note-heading"
              className="mt-1 font-display text-xl font-semibold text-[#e9dec9] sm:text-2xl"
            >
              What Built This Place
            </h3>
            <ul className="mt-3 divide-y divide-[rgba(197,155,83,0.14)]">
              {WHAT_BUILT_THIS_PLACE.map((title) => (
                <li
                  key={title}
                  className="py-2 font-body text-[15.5px] leading-snug text-[#e9dec9] first:pt-0 last:pb-0"
                >
                  {title}
                </li>
              ))}
            </ul>
          </section>

          {/* Right Card: Secret Artifact — The Someday Shelf */}
          <section
            aria-labelledby="vault-someday-heading"
            data-testid="vault-shelf-of-someday"
            className="flex flex-col rounded-sm border border-[rgba(92,141,137,0.42)] bg-[#140f0c]/92 p-4 sm:p-5"
          >
            <p className="font-mono text-[11px] text-[#5c8d89]">
              Secret Artifact
            </p>
            <h3
              id="vault-someday-heading"
              className="mt-1 font-display text-xl font-semibold text-[#e9dec9] sm:text-2xl"
            >
              The Someday Shelf
            </h3>
            <p className="mt-1 font-body text-sm text-[#a8967c]">
              Too many dreams, not enough time.
            </p>
            <ul className="mt-3 list-disc space-y-2.5 pl-4 marker:text-[#5c8d89]">
              {SHELF_OF_SOMEDAY.map((item) => (
                <li key={item.title} className="pl-1 font-body text-sm leading-relaxed text-[#a8967c]">
                  <span className="font-semibold text-[#e9dec9]">{item.title}</span>
                  <span>: {item.detail}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Persistent Guestbook Ledger */}
        <VaultGuestbookLedger />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(197,155,83,0.2)] pt-4">
          <button
            type="button"
            data-testid="safe-relock-button"
            onClick={handleResetDials}
            className="inline-flex min-h-[40px] items-center rounded-sm border border-[rgba(197,155,83,0.32)] bg-[#120e0b] px-4 py-2 font-mono text-xs text-[#a8967c] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            ← Spin Safe Dials Again
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center rounded-sm border border-[#c59b53] bg-[#c59b53] px-5 py-2 font-body text-sm font-semibold text-[#120e0b] transition-colors hover:bg-[#d8b067] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9dec9]"
          >
            Close Folio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="hidden-safe-vault" data-vault-state={vaultState}>
      {/* Vault Modal Header */}
      <div className="flex items-start justify-between gap-4 border-b border-[rgba(197,155,83,0.22)] pb-3.5">
        <div>
          <p className="font-mono text-xs text-[#c59b53]">
            [HIDDEN VAULT · 3-DIAL COMBINATION SAFE]
          </p>
          <h2
            id="folio-modal-title"
            className="mt-1 font-display text-2xl font-semibold text-[#e9dec9] sm:text-3xl"
          >
            The Hidden Wall Safe
          </h2>
          <p className="mt-0.5 font-body text-sm text-[#a8967c]">
            Behind the Ornate Portrait · Spin each brass dial (0–9) to unlock the Easter Egg Folio
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close The Hidden Wall Safe"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#120e0b] font-mono text-sm text-[#a8967c] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
        >
          ✕
        </button>
      </div>

      {/* 16:9 Painted Safe Illustration with Interactive Rotating Brass Dials */}
      <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden rounded-sm border border-[rgba(197,155,83,0.38)] bg-[#120e0b] shadow-[0_18px_46px_rgba(0,0,0,0.7)]">
        <img
          src={ASSET_MANIFEST.media.hiddenSafe}
          alt="Hidden iron wall safe behind the swung-open ornate portrait with three brass combination dials"
          referrerPolicy="no-referrer"
          decoding="async"
          draggable={false}
          className="h-full w-full select-none object-cover"
        />

        {/* Subtle warm lock-release shimmer when all three dials match */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
            vaultState === 'unlocking' ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background:
              'radial-gradient(circle at 50% 56%, rgba(246, 206, 118, 0.34) 0%, rgba(197, 155, 83, 0.14) 26%, transparent 58%)',
          }}
        />

        {/* Ambient Easter Egg: clickable brass picture light above the hidden safe */}
        <button
          type="button"
          data-testid="safe-lamp-easter-egg"
          aria-label="Flicker the brass picture light above the safe"
          onClick={handleLampFlicker}
          style={{ left: '41%', top: '4%', width: '18%', height: '9%' }}
          className="absolute z-10 cursor-pointer rounded-full bg-transparent focus-visible:outline-1 focus-visible:outline-[#c59b53]/70"
        >
          {lampBurstKey > 0 && (
            <span
              key={lampBurstKey}
              aria-hidden="true"
              className="candle-flicker-overlay pointer-events-none absolute -inset-x-[40%] -top-[60%] -bottom-[140%] rounded-full"
            />
          )}
        </button>

        {/* Three Interactive Brass Combination Dials Pinned Directly Over Painted Safe Dials */}
        {DIAL_SLOTS.map((slot) => {
          const digit = dials[slot.index];
          const rotation = angles[slot.index];
          return (
            <button
              key={slot.index}
              type="button"
              data-testid={`safe-dial-${slot.index}`}
              data-digit={String(digit)}
              aria-label={`Safe Dial ${slot.roman} (${slot.label}), digit ${digit}. Click to spin forward, Shift-click or right-click to spin back.`}
              onClick={(e) => handleDialClick(slot.index, e)}
              onContextMenu={(e) => handleDialContextMenu(slot.index, e)}
              onWheel={(e) => handleDialWheel(slot.index, e)}
              onKeyDown={(e) => handleDialKeyDown(slot.index, e)}
              style={{
                left: `${slot.leftPercent}%`,
                top: `${slot.topPercent}%`,
              }}
              className={`group absolute w-[6.3%] aspect-square -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c879] ${
                vaultState === 'unlocking'
                  ? 'shadow-[0_0_22px_rgba(246,206,118,0.85)]'
                  : 'hover:shadow-[0_0_16px_rgba(242,194,104,0.68)]'
              }`}
            >
              {/* Fixed 12 o'clock brass index marker */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[13%] left-1/2 z-20 h-0 w-0 -translate-x-1/2 border-x-[4px] border-t-[6px] border-x-transparent border-t-[#f5d58a]"
              />

              {/* Rotating engraved 0-9 brass dial wheel */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                style={{ transform: `rotate(${rotation}deg)` }}
                className="pointer-events-none h-full w-full transition-transform duration-200 ease-out"
              >
                <defs>
                  <radialGradient id={`dial-rim-${slot.index}`} cx="38%" cy="32%" r="70%">
                    <stop offset="0%" stopColor="#e8c474" />
                    <stop offset="58%" stopColor="#b08239" />
                    <stop offset="100%" stopColor="#583c17" />
                  </radialGradient>
                </defs>
                {/* Outer knurled brass ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="48"
                  fill={`url(#dial-rim-${slot.index})`}
                  stroke="#2b1c0c"
                  strokeWidth="2.5"
                />
                {/* Recessed dark dial track */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="#231910"
                  stroke="#d9b265"
                  strokeWidth="1.5"
                />
                {/* 10 engraved tick notches and radial digits 0..9 */}
                {DIAL_DIGITS.map((d) => {
                  const deg = d * 36;
                  return (
                    <g key={d} transform={`rotate(${deg} 50 50)`}>
                      <line
                        x1="50"
                        y1="10.5"
                        x2="50"
                        y2="16"
                        stroke={d === digit ? '#ffe39c' : '#c59b53'}
                        strokeWidth={d === digit ? '2.2' : '1.4'}
                        strokeLinecap="round"
                      />
                      <text
                        x="50"
                        y="26.5"
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        fill={d === digit ? '#fff1c9' : '#c59b53'}
                      >
                        {d}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Upright brass center boss displaying the active digit clearly */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-[27%] flex items-center justify-center rounded-full border font-mono text-[11px] font-bold leading-none shadow-inner transition-colors sm:text-xs ${
                  vaultState === 'unlocking'
                    ? 'border-[#ffe5a3] bg-[#2a2010] text-[#ffe5a3]'
                    : 'border-[#d4aa5a]/85 bg-[#1a120b]/92 text-[#f3dfb6] group-hover:border-[#f4cc7b] group-hover:text-[#fff3d2]'
                }`}
              >
                {digit}
              </span>
            </button>
          );
        })}
      </div>

      {/* Compact Brass Readout & Fine-Step Controls Below Safe */}
      <div className="mt-4 flex flex-col gap-3 rounded-sm border border-[rgba(197,155,83,0.24)] bg-[#120e0b]/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {DIAL_SLOTS.map((slot) => {
            const digit = dials[slot.index];
            return (
              <div
                key={slot.index}
                className="flex flex-col items-center rounded-sm border border-[rgba(197,155,83,0.25)] bg-[#1c1511] px-2.5 py-2"
              >
                <span className="font-mono text-[10px] tracking-wider text-[#a8967c] uppercase">
                  Dial {slot.roman}
                </span>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid={`safe-dial-${slot.index}-dec`}
                    aria-label={`Spin Dial ${slot.roman} backward`}
                    onClick={() => rotateDialBy(slot.index, -1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-[rgba(197,155,83,0.3)] bg-[#120e0b] font-mono text-sm text-[#c59b53] transition-colors hover:border-[#c59b53] hover:bg-[#2a2018] hover:text-[#e9dec9]"
                  >
                    −
                  </button>
                  <span
                    data-testid={`safe-dial-${slot.index}-value`}
                    className="w-6 text-center font-mono text-lg font-semibold tabular-nums text-[#e9dec9]"
                  >
                    {digit}
                  </span>
                  <button
                    type="button"
                    data-testid={`safe-dial-${slot.index}-inc`}
                    aria-label={`Spin Dial ${slot.roman} forward`}
                    onClick={() => rotateDialBy(slot.index, 1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-[rgba(197,155,83,0.3)] bg-[#120e0b] font-mono text-sm text-[#c59b53] transition-colors hover:border-[#c59b53] hover:bg-[#2a2018] hover:text-[#e9dec9]"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end">
          <p className="font-mono text-[11px] text-[#a8967c]">
            {vaultState === 'unlocking' ? (
              <span className="text-[#f3d188]">Tumblers aligned — unlocking vault…</span>
            ) : (
              'Click, scroll, or step each brass dial (0–9)'
            )}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="safe-reset-button"
              onClick={handleResetDials}
              className="inline-flex min-h-[36px] items-center rounded-sm border border-[rgba(197,155,83,0.28)] bg-[#1c1511] px-3 py-1.5 font-mono text-xs text-[#a8967c] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9]"
            >
              Reset 0-0-0
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[36px] items-center rounded-sm border border-[rgba(197,155,83,0.4)] bg-[#120e0b] px-3.5 py-1.5 font-body text-sm text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
