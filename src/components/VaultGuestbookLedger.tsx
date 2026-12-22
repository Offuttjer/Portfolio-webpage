import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  createVaultGuestbookService,
  formatLedgerDate,
  getVaultSigilLabel,
  GUESTBOOK_MAX_NAME_LENGTH,
  GUESTBOOK_MAX_NOTE_LENGTH,
  VAULT_SIGILS,
  type GuestbookEntry,
  type GuestbookMode,
  type VaultSigilId,
} from '../utils/vaultGuestbook';
import { VaultSigilIcon } from './VaultSigilIcon';
import { soundEngine } from '../audio/soundEngine';

export function VaultGuestbookLedger() {
  const service = useMemo(() => createVaultGuestbookService(), []);
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [mode, setMode] = useState<GuestbookMode>(service.mode);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [sigil, setSigil] = useState<VaultSigilId>('key');
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    service
      .load()
      .then((result) => {
        if (!active) return;
        setEntries(result.entries);
        setMode(result.mode);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [service]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setConfirmation(null);
    setSubmitting(true);

    try {
      const result = await service.submit({ name, note, sigil });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      soundEngine.playSafeDialTick();
      setEntries(result.entries);
      setMode(result.mode);
      setName('');
      setNote('');
      setConfirmation(`Signed as ${result.entry.name}.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="vault-guestbook-heading"
      data-testid="vault-guestbook-ledger"
      className="mt-5 rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#140f0c]/90 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(197,155,83,0.2)] pb-3">
        <div>
          <h3
            id="vault-guestbook-heading"
            className="font-display text-xl font-semibold text-[#e9dec9] sm:text-2xl"
          >
            Guestbook Ledger
          </h3>
          <p className="mt-0.5 font-body text-sm text-[#a8967c]">
            Leave your mark for the next explorer who cracks the portrait safe.
          </p>
        </div>
        <p className="font-mono text-xs text-[#a8967c] tabular-nums">
          <span>{entries.length} {entries.length === 1 ? 'entry' : 'entries'}</span>
          <span aria-hidden="true"> · </span>
          <span>{mode === 'remote' ? 'Shared ledger' : 'Saved locally'}</span>
        </p>
      </div>

      {/* Sign Form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div>
            <label
              htmlFor="guestbook-name"
              className="block font-body text-sm text-[#e9dec9]"
            >
              Your name
            </label>
            <input
              id="guestbook-name"
              name="name"
              type="text"
              required
              maxLength={GUESTBOOK_MAX_NAME_LENGTH}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
                if (confirmation) setConfirmation(null);
              }}
              placeholder="Traveler, recruiter, curious goblin…"
              autoComplete="name"
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-[rgba(197,155,83,0.34)] bg-[#1c1511] px-3 py-2 font-body text-sm text-[#e9dec9] placeholder:text-[#a8967c]/65 transition-colors focus:border-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c59b53]"
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="guestbook-note"
                className="block font-body text-sm text-[#e9dec9]"
              >
                Short note <span className="text-[#a8967c]">(optional)</span>
              </label>
              <span className="font-mono text-[11px] text-[#a8967c] tabular-nums">
                {note.length}/{GUESTBOOK_MAX_NOTE_LENGTH}
              </span>
            </div>
            <input
              id="guestbook-note"
              name="note"
              type="text"
              maxLength={GUESTBOOK_MAX_NOTE_LENGTH}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (error) setError(null);
                if (confirmation) setConfirmation(null);
              }}
              placeholder="A toast, a clue, or a favorite room…"
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-[rgba(197,155,83,0.34)] bg-[#1c1511] px-3 py-2 font-body text-sm text-[#e9dec9] placeholder:text-[#a8967c]/65 transition-colors focus:border-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c59b53]"
            />
          </div>
        </div>

        {/* 10-Option Sigil Picker */}
        <div>
          <span
            id="guestbook-sigil-label"
            className="block font-body text-sm text-[#e9dec9]"
          >
            Choose a sigil
          </span>
          <div
            role="radiogroup"
            aria-labelledby="guestbook-sigil-label"
            className="mt-1.5 grid grid-cols-5 gap-1.5 sm:grid-cols-10"
          >
            {VAULT_SIGILS.map((option) => {
              const selected = sigil === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-testid={`guestbook-sigil-${option.id}`}
                  onClick={() => setSigil(option.id)}
                  className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-sm border px-1 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c59b53] ${
                    selected
                      ? 'border-[#c59b53] bg-[#c59b53]/18 text-[#f3dfb6]'
                      : 'border-[rgba(197,155,83,0.22)] bg-[#1c1511]/80 text-[#a8967c] hover:border-[rgba(197,155,83,0.5)] hover:text-[#e9dec9]'
                  }`}
                >
                  <VaultSigilIcon sigil={option.id} className="h-4 w-4 shrink-0" />
                  <span className="truncate font-mono text-[10px] leading-none">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-h-[20px] font-body text-sm">
            {error && (
              <p role="alert" data-testid="guestbook-error" className="text-[#f0a06e]">
                {error}
              </p>
            )}
            {!error && confirmation && (
              <p role="status" data-testid="guestbook-confirmation" className="text-[#c59b53]">
                {confirmation}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            data-testid="guestbook-submit-btn"
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-sm border border-[#c59b53] bg-[#c59b53] px-5 py-2 font-body text-sm font-semibold text-[#120e0b] transition-colors hover:bg-[#d8b067] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9dec9]"
          >
            {submitting ? 'Signing…' : 'Sign Ledger'}
          </button>
        </div>
      </form>

      {/* Recorded Signatures */}
      <div className="mt-5 border-t border-[rgba(197,155,83,0.2)] pt-2">
        {loading ? (
          <p className="py-4 font-body text-sm text-[#a8967c]">Opening ledger…</p>
        ) : entries.length === 0 ? (
          <p className="py-4 font-body text-sm text-[#a8967c]">
            No signatures recorded yet. Be the first to sign.
          </p>
        ) : (
          <ul
            data-testid="guestbook-entries-list"
            className="divide-y divide-[rgba(197,155,83,0.16)]"
          >
            {entries.map((entry) => (
              <li
                key={entry.id}
                data-testid={`guestbook-entry-${entry.id}`}
                className="flex items-start gap-3 py-3"
              >
                <span
                  title={getVaultSigilLabel(entry.sigil)}
                  className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.26)] bg-[#1c1511] text-[#c59b53]"
                >
                  <VaultSigilIcon sigil={entry.sigil} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-display text-lg font-semibold leading-tight text-[#e9dec9]">
                      {entry.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#a8967c] tabular-nums">
                      <span>{getVaultSigilLabel(entry.sigil)}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatLedgerDate(entry.createdAt)}</span>
                      {entry.seeded && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Archive</span>
                        </>
                      )}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="mt-1 font-body text-[15px] italic leading-snug text-[#e9dec9]/85">
                      “{entry.note}”
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
