import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

export interface VaultClueConfig {
  digit: string;
  hint?: string;
}

interface VaultClueHitzoneProps {
  projectId: string;
  clue: VaultClueConfig;
}

const REVEAL_DURATION_MS = 4800;

export function VaultClueHitzone({ projectId, clue }: VaultClueHitzoneProps) {
  const [revealKey, setRevealKey] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setRevealKey(0);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [projectId]);

  const handleInspect = () => {
    soundEngine.playSafeDialTick();
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setRevealKey((prev) => prev + 1);
    timerRef.current = window.setTimeout(() => {
      setRevealKey(0);
      timerRef.current = null;
    }, REVEAL_DURATION_MS);
  };

  return (
    <div className="relative flex items-center justify-center">
      {revealKey > 0 && (
        <div
          key={revealKey}
          role="status"
          aria-live="polite"
          data-testid={`vault-clue-reveal-${projectId}`}
          className="vault-clue-reveal pointer-events-none absolute bottom-full left-1/2 z-20 mb-4 w-max min-w-[68px] max-w-[min(320px,calc(100vw-4rem))] -translate-x-1/2 rounded-sm border border-[rgba(197,155,83,0.48)] bg-[#140f0b]/96 px-3.5 py-2.5 text-center shadow-[0_14px_34px_rgba(0,0,0,0.78)]"
        >
          <p className="font-display text-2xl font-semibold leading-none text-[#f3d188] tabular-nums">
            {clue.digit}
          </p>
          {clue.hint && (
            <p className="mt-2 border-t border-[rgba(197,155,83,0.22)] pt-2 font-body text-[13.5px] italic leading-snug text-[#e9dec9]/90">
              {clue.hint}
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleInspect}
        data-testid={`vault-clue-hitzone-${projectId}`}
        aria-label="Inspect hidden mark"
        className="h-9 w-12 shrink-0 cursor-pointer rounded-full border-0 bg-transparent transition-[background-image,box-shadow] duration-200 hover:bg-[radial-gradient(circle,rgba(224,174,88,0.18)_0%,rgba(197,155,83,0.07)_52%,transparent_76%)] hover:shadow-[0_0_16px_rgba(197,155,83,0.18)] focus-visible:bg-[radial-gradient(circle,rgba(224,174,88,0.22)_0%,rgba(197,155,83,0.09)_52%,transparent_76%)] focus-visible:shadow-[0_0_18px_rgba(197,155,83,0.24)] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]/55"
      />
    </div>
  );
}
