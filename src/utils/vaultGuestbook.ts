/**
 * Curated content, validation helpers, and pluggable persistence service
 * for The Fablewright Secret Vault Easter Egg folio and Guestbook Ledger.
 */

export type VaultSigilId =
  | 'key'
  | 'lantern'
  | 'goblin'
  | 'quill'
  | 'compass'
  | 'book'
  | 'dice'
  | 'flame'
  | 'gear'
  | 'owl';

export interface VaultSigilDefinition {
  id: VaultSigilId;
  label: string;
}

export const VAULT_SIGILS: readonly VaultSigilDefinition[] = [
  { id: 'key', label: 'Key' },
  { id: 'lantern', label: 'Lantern' },
  { id: 'goblin', label: 'Goblin' },
  { id: 'quill', label: 'Quill' },
  { id: 'compass', label: 'Compass' },
  { id: 'book', label: 'Tome' },
  { id: 'dice', label: 'Die' },
  { id: 'flame', label: 'Ember' },
  { id: 'gear', label: 'Gear' },
  { id: 'owl', label: 'Owl' },
];

export const VAULT_SIGIL_IDS: ReadonlySet<string> = new Set(
  VAULT_SIGILS.map((s) => s.id)
);

export const VAULT_MOTTO = 'Take chances, make mistakes, and get messy!';
export const VAULT_MOTTO_ATTRIBUTION = 'Ms. Frizzle';
export const VAULT_GOBLIN_FOOTNOTE = 'The goblins took this motto too literally.';

export const WHAT_BUILT_THIS_PLACE: readonly string[] = [
  "Ender's Game",
  'Watership Down',
  'Binary Search Trees',
  'Brandon Sanderson',
  'Patrick Rothfuss',
  'Justin Cronin',
  'The Legend of Zelda',
  'Kingdom Hearts',
];

export interface SomedayShelfItem {
  title: string;
  detail: string;
}

export const SHELF_OF_SOMEDAY: readonly SomedayShelfItem[] = [
  {
    title: 'Multi-AI IFS personality architecture',
    detail: 'If I am built from multiple people in my head, why not simulate that with AI? Is that sentience?',
  },
  {
    title: 'VR films (haunted house; D-Day landing)',
    detail: 'Someone needs to discover the rules of VR storytelling. Why not me?',
  },
  {
    title: "Five more novels in Kivu's world",
    detail: 'Stories of magic and wonder. Rise and fall of dynasties.',
  },
  {
    title: 'Cookies',
    detail: 'yum.',
  },
  {
    title: 'Clean-code & edge-case tooling',
    detail: 'I think we should build code like we build bridges: safe.',
  },
];

export interface GuestbookEntry {
  id: string;
  name: string;
  note: string;
  sigil: VaultSigilId;
  createdAt: string;
  seeded?: boolean;
}

export interface GuestbookDraftInput {
  name: string;
  note?: string;
  sigil: string;
}

export interface GuestbookValidationResult {
  ok: true;
  value: {
    name: string;
    note: string;
    sigil: VaultSigilId;
  };
}

export interface GuestbookValidationError {
  ok: false;
  error: string;
}

export const GUESTBOOK_MAX_NAME_LENGTH = 40;
export const GUESTBOOK_MAX_NOTE_LENGTH = 180;
export const GUESTBOOK_MAX_ENTRIES = 100;
export const GUESTBOOK_STORAGE_KEY = 'wondergrok_vault_guestbook_v1';

export const SEEDED_GUESTBOOK_ENTRIES: readonly GuestbookEntry[] = [
  {
    id: 'seed-zombie-cid',
    name: 'Zombie Cid',
    note: 'Five stars for the braised ramen. Still trying to remember where I left my jaw.',
    sigil: 'book',
    createdAt: '2026-01-14T18:30:00.000Z',
    seeded: true,
  },
  {
    id: 'seed-boyd-edwards',
    name: 'Boyd Edwards',
    note: 'Checked the back hallway twice. Zero complaints, though the lantern could use fresh oil.',
    sigil: 'lantern',
    createdAt: '2026-02-03T09:15:00.000Z',
    seeded: true,
  },
  {
    id: 'seed-drunk-goblin',
    name: 'Drunk Goblin',
    note: 'hic. found the shiny brass wheels. only licked two of them. mostly.',
    sigil: 'goblin',
    createdAt: '2026-03-11T23:42:00.000Z',
    seeded: true,
  },
];

export function isVaultSigilId(value: unknown): value is VaultSigilId {
  return typeof value === 'string' && VAULT_SIGIL_IDS.has(value);
}

export function getVaultSigilLabel(sigil: VaultSigilId): string {
  return VAULT_SIGILS.find((s) => s.id === sigil)?.label ?? 'Key';
}

export function normalizeGuestbookEntryInput(
  input: GuestbookDraftInput
): GuestbookValidationResult | GuestbookValidationError {
  const name = input.name.trim().replace(/\s+/g, ' ');
  const note = (input.note ?? '').trim().replace(/\s+/g, ' ');

  if (name.length === 0) {
    return { ok: false, error: 'Please enter a name before signing the ledger.' };
  }
  if (name.length > GUESTBOOK_MAX_NAME_LENGTH) {
    return {
      ok: false,
      error: `Name must be ${GUESTBOOK_MAX_NAME_LENGTH} characters or fewer.`,
    };
  }
  if (note.length > GUESTBOOK_MAX_NOTE_LENGTH) {
    return {
      ok: false,
      error: `Note must be ${GUESTBOOK_MAX_NOTE_LENGTH} characters or fewer.`,
    };
  }
  const sigil: VaultSigilId = isVaultSigilId(input.sigil) ? input.sigil : 'key';

  return {
    ok: true,
    value: { name, note, sigil },
  };
}

export function isValidGuestbookEntry(raw: unknown): raw is GuestbookEntry {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const record = raw as Record<string, unknown>;
  if (typeof record.id !== 'string' || record.id.trim().length === 0) return false;
  if (typeof record.name !== 'string' || record.name.trim().length === 0) return false;
  if (typeof record.note !== 'string') return false;
  if (!isVaultSigilId(record.sigil)) return false;
  if (typeof record.createdAt !== 'string' || Number.isNaN(Date.parse(record.createdAt))) {
    return false;
  }
  return true;
}

export function mergeGuestbookEntries(
  incoming: readonly GuestbookEntry[],
  seeded: readonly GuestbookEntry[] = SEEDED_GUESTBOOK_ENTRIES
): GuestbookEntry[] {
  const byId = new Map<string, GuestbookEntry>();

  for (const seed of seeded) {
    byId.set(seed.id, { ...seed, seeded: true });
  }
  for (const entry of incoming) {
    if (!isValidGuestbookEntry(entry)) continue;
    byId.set(entry.id, {
      id: entry.id.trim(),
      name: entry.name.trim().slice(0, GUESTBOOK_MAX_NAME_LENGTH),
      note: entry.note.trim().slice(0, GUESTBOOK_MAX_NOTE_LENGTH),
      sigil: entry.sigil,
      createdAt: entry.createdAt,
      seeded: entry.seeded ?? entry.id.startsWith('seed-'),
    });
  }

  return Array.from(byId.values())
    .sort((a, b) => {
      const aSeed = Boolean(a.seeded);
      const bSeed = Boolean(b.seeded);
      if (aSeed !== bSeed) return aSeed ? 1 : -1;
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    })
    .slice(0, GUESTBOOK_MAX_ENTRIES);
}

export function parseStoredGuestbookEntries(rawJson: string | null): GuestbookEntry[] {
  if (!rawJson) return [];
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidGuestbookEntry);
  } catch {
    return [];
  }
}

export function createGuestbookEntry(
  validated: GuestbookValidationResult['value'],
  nowIso: string = new Date().toISOString()
): GuestbookEntry {
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return {
    id: `entry-${Date.now().toString(36)}-${randomSuffix}`,
    name: validated.name,
    note: validated.note,
    sigil: validated.sigil,
    createdAt: nowIso,
    seeded: false,
  };
}

export function formatLedgerDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Undated';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export interface KeyValueStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type GuestbookMode = 'local' | 'remote';

export interface VaultGuestbookAdapter {
  readonly mode: GuestbookMode;
  loadEntries(): Promise<GuestbookEntry[]>;
  saveEntry(entry: GuestbookEntry): Promise<GuestbookEntry[]>;
}

export interface GuestbookLoadResult {
  entries: GuestbookEntry[];
  mode: GuestbookMode;
  usedFallback: boolean;
}

export interface VaultGuestbookService {
  readonly mode: GuestbookMode;
  load(): Promise<GuestbookLoadResult>;
  submit(input: GuestbookDraftInput): Promise<
    | { ok: true; entry: GuestbookEntry; entries: GuestbookEntry[]; mode: GuestbookMode; usedFallback: boolean }
    | { ok: false; error: string }
  >;
}

function getBrowserLocalStorage(): KeyValueStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createLocalStorageGuestbookAdapter(
  storage: KeyValueStorageLike | null = getBrowserLocalStorage(),
  storageKey: string = GUESTBOOK_STORAGE_KEY
): VaultGuestbookAdapter {
  const readCustomEntries = (): GuestbookEntry[] => {
    if (!storage) return [];
    try {
      return parseStoredGuestbookEntries(storage.getItem(storageKey)).filter(
        (entry) => !entry.seeded && !entry.id.startsWith('seed-')
      );
    } catch {
      return [];
    }
  };

  return {
    mode: 'local',
    async loadEntries() {
      return mergeGuestbookEntries(readCustomEntries());
    },
    async saveEntry(entry) {
      const customEntries = readCustomEntries();
      const nextCustom = [entry, ...customEntries.filter((e) => e.id !== entry.id)].slice(
        0,
        GUESTBOOK_MAX_ENTRIES - SEEDED_GUESTBOOK_ENTRIES.length
      );
      if (storage) {
        try {
          storage.setItem(storageKey, JSON.stringify(nextCustom));
        } catch {
          // Keep in-memory return value intact if storage quota is exceeded
        }
      }
      return mergeGuestbookEntries(nextCustom);
    },
  };
}

export function createRemoteEndpointGuestbookAdapter(
  endpointUrl: string,
  fetchFn: typeof fetch = fetch
): VaultGuestbookAdapter {
  const normalizedUrl = endpointUrl.trim();
  return {
    mode: 'remote',
    async loadEntries() {
      const response = await fetchFn(normalizedUrl, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`Guestbook fetch failed (${response.status})`);
      }
      const payload: unknown = await response.json();
      const list = Array.isArray(payload)
        ? payload
        : payload && typeof payload === 'object' && Array.isArray((payload as { entries?: unknown }).entries)
          ? (payload as { entries: unknown[] }).entries
          : null;
      if (!list) {
        throw new Error('Guestbook endpoint returned an invalid response shape');
      }
      return mergeGuestbookEntries(list.filter(isValidGuestbookEntry));
    },
    async saveEntry(entry) {
      const response = await fetchFn(normalizedUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(entry),
      });
      if (!response.ok) {
        throw new Error(`Guestbook submit failed (${response.status})`);
      }
      const payload: unknown = await response.json().catch(() => null);
      if (Array.isArray(payload)) {
        return mergeGuestbookEntries(payload.filter(isValidGuestbookEntry));
      }
      if (
        payload &&
        typeof payload === 'object' &&
        Array.isArray((payload as { entries?: unknown }).entries)
      ) {
        return mergeGuestbookEntries(
          (payload as { entries: unknown[] }).entries.filter(isValidGuestbookEntry)
        );
      }
      return this.loadEntries();
    },
  };
}

/**
 * Resolves an optional env-configured cross-visitor ledger endpoint URL.
 * Leave VITE_VAULT_GUESTBOOK_ENDPOINT empty for offline/localStorage preview mode.
 */
export function resolveGuestbookEndpoint(
  rawValue?: string
): string | null {
  const candidate =
    rawValue !== undefined
      ? rawValue
      : typeof import.meta !== 'undefined' && import.meta.env
        ? (import.meta.env.VITE_VAULT_GUESTBOOK_ENDPOINT as string | undefined)
        : undefined;
  if (typeof candidate !== 'string') return null;
  const trimmed = candidate.trim();
  if (!trimmed) return null;
  if (!/^(\/|https?:\/\/)/i.test(trimmed)) return null;
  return trimmed;
}

export function createVaultGuestbookService(options?: {
  endpointUrl?: string | null;
  storage?: KeyValueStorageLike | null;
  fetchFn?: typeof fetch;
}): VaultGuestbookService {
  const localAdapter = createLocalStorageGuestbookAdapter(options?.storage);
  const resolvedEndpoint =
    options?.endpointUrl !== undefined
      ? options.endpointUrl
      : resolveGuestbookEndpoint();
  const remoteAdapter = resolvedEndpoint
    ? createRemoteEndpointGuestbookAdapter(resolvedEndpoint, options?.fetchFn)
    : null;

  const activeMode: GuestbookMode = remoteAdapter ? 'remote' : 'local';

  return {
    mode: activeMode,
    async load() {
      if (remoteAdapter) {
        try {
          const entries = await remoteAdapter.loadEntries();
          return { entries, mode: 'remote', usedFallback: false };
        } catch {
          const entries = await localAdapter.loadEntries();
          return { entries, mode: 'local', usedFallback: true };
        }
      }
      const entries = await localAdapter.loadEntries();
      return { entries, mode: 'local', usedFallback: false };
    },
    async submit(input) {
      const validation = normalizeGuestbookEntryInput(input);
      if (!validation.ok) {
        return { ok: false, error: validation.error };
      }
      const entry = createGuestbookEntry(validation.value);
      if (remoteAdapter) {
        try {
          const entries = await remoteAdapter.saveEntry(entry);
          // Mirror locally so offline reloads keep the visitor's own signature.
          await localAdapter.saveEntry(entry);
          return { ok: true, entry, entries, mode: 'remote', usedFallback: false };
        } catch {
          const entries = await localAdapter.saveEntry(entry);
          return { ok: true, entry, entries, mode: 'local', usedFallback: true };
        }
      }
      const entries = await localAdapter.saveEntry(entry);
      return { ok: true, entry, entries, mode: 'local', usedFallback: false };
    },
  };
}
