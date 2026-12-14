import { useEffect } from 'react';

interface ClueJournalModalProps {
  open: boolean;
  cluesFound: number;
  onClose: () => void;
  onGoToSafeStub: () => void;
}

export function ClueJournalModal({
  open,
  cluesFound,
  onClose,
  onGoToSafeStub,
}: ClueJournalModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0705]/80 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="clue-journal-title"
        className="folio-surface relative w-full max-w-lg rounded-sm p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[rgba(197,155,83,0.22)] pb-4">
          <div>
            <p className="font-mono text-xs text-[#c59b53]">
              🗝️ {cluesFound}/3 Clues · Phase 1 Stub
            </p>
            <h2
              id="clue-journal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#e9dec9]"
            >
              Manor Clue Journal
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Clue Journal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#120e0b] font-mono text-sm text-[#a8967c] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9]"
          >
            ✕
          </button>
        </div>

        <p className="mt-4 font-body text-sm leading-relaxed text-[#a8967c]">
          Placeholder journal for the future 3-clue Hidden Safe Easter Egg behind
          the Crooked Tapestry in Wing I. Puzzle state and clue discovery triggers
          are intentionally left unbuilt in Phase 1.
        </p>

        <div className="mt-5 space-y-2.5">
          {['Clue I — Reserved Slot', 'Clue II — Reserved Slot', 'Clue III — Reserved Slot'].map(
            (slot) => (
              <div
                key={slot}
                className="flex items-center justify-between rounded-sm border border-dashed border-[rgba(197,155,83,0.28)] bg-[#120e0b]/80 px-4 py-3"
              >
                <span className="font-mono text-xs text-[#a8967c]">{slot}</span>
                <span className="font-mono text-[11px] text-[#5c8d89]">Unbuilt</span>
              </div>
            )
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(197,155,83,0.18)] pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToSafeStub();
            }}
            className="font-body text-sm text-[#c59b53] underline decoration-[#c59b53]/40 underline-offset-4 transition-colors hover:text-[#e08a42]"
          >
            Visit Crooked Tapestry Stub →
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center rounded-sm border border-[rgba(197,155,83,0.4)] bg-[#120e0b] px-4 py-2 font-body text-sm text-[#e9dec9] transition-colors hover:border-[#c59b53]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
