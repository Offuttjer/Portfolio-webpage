import { useEffect } from 'react';

interface SecretPassageModalProps {
  open: boolean;
  promptText: string;
  onConfirm: () => void;
  onDecline: () => void;
}

export function SecretPassageModal({
  open,
  promptText,
  onConfirm,
  onDecline,
}: SecretPassageModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onDecline();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onDecline]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="secret-passage-title"
      data-testid="secret-passage-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120e0b]/74 p-4 backdrop-blur-[2px]"
      onClick={onDecline}
    >
      <div
        className="parchment-note relative w-full max-w-sm rounded-xs px-7 py-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Inset antique brass storybook frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-xs border border-[#8e672f]/45"
        />

        {/* Delicate corner ticks */}
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          className="pointer-events-none absolute top-3 left-3 h-3.5 w-3.5 text-[#8e672f]/75"
        >
          <path d="M1 12V1H12" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          className="pointer-events-none absolute top-3 right-3 h-3.5 w-3.5 text-[#8e672f]/75"
        >
          <path d="M17 12V1H6" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          className="pointer-events-none absolute bottom-3 left-3 h-3.5 w-3.5 text-[#8e672f]/75"
        >
          <path d="M1 6V17H12" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          className="pointer-events-none absolute right-3 bottom-3 h-3.5 w-3.5 text-[#8e672f]/75"
        >
          <path d="M17 6V17H6" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>

        {/* Subtle ember-seal flourish */}
        <div
          aria-hidden="true"
          className="mx-auto mb-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#9b6a2c]/55 bg-[#d9bf94]/55 text-[#8f4419] shadow-inner"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M12 3.5C14.8 7 17 9.6 17 13a5 5 0 1 1-10 0c0-2.2 1.2-4.2 2.6-5.8.1 1.6.9 2.6 1.8 3.2-.2-2.4.3-4.7.6-6.9Z" />
          </svg>
        </div>

        <h2
          id="secret-passage-title"
          className="relative font-display text-2xl font-semibold leading-snug text-[#1f1610] sm:text-[1.65rem]"
        >
          {promptText}
        </h2>

        <div className="relative mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            data-testid="secret-passage-yes"
            onClick={onConfirm}
            className="min-w-[104px] cursor-pointer rounded-xs border border-[#7f5924] bg-[#241912] px-5 py-2 font-display text-base font-semibold tracking-wide text-[#f3e8d2] shadow-[0_6px_16px_rgba(31,22,16,0.28)] transition-colors hover:bg-[#3a271a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8e672f]"
          >
            Yes
          </button>
          <button
            type="button"
            data-testid="secret-passage-no"
            onClick={onDecline}
            className="min-w-[104px] cursor-pointer rounded-xs border border-[#8e672f]/65 bg-[#ead9ba]/80 px-5 py-2 font-display text-base font-semibold tracking-wide text-[#2d2017] transition-colors hover:bg-[#dfca9f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8e672f]"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
}
