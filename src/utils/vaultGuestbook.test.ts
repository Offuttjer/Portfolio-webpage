import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createVaultGuestbookService,
  formatLedgerDate,
  GUESTBOOK_MAX_NAME_LENGTH,
  GUESTBOOK_MAX_NOTE_LENGTH,
  mergeGuestbookEntries,
  normalizeGuestbookEntryInput,
  resolveGuestbookEndpoint,
  SEEDED_GUESTBOOK_ENTRIES,
  SHELF_OF_SOMEDAY,
  VAULT_GOBLIN_FOOTNOTE,
  VAULT_MOTTO,
  VAULT_SIGILS,
  WHAT_BUILT_THIS_PLACE,
  type KeyValueStorageLike,
} from './vaultGuestbook';

function createMemoryStorage(): KeyValueStorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

test('Secret Vault defines motto, 10 unique sigils, 8 influences, and exact 5 someday items', () => {
  assert.equal(VAULT_MOTTO, 'Take chances, make mistakes, and get messy!');
  assert.equal(VAULT_GOBLIN_FOOTNOTE, 'The goblins took this motto too literally.');
  assert.equal(VAULT_SIGILS.length, 10);
  assert.equal(new Set(VAULT_SIGILS.map((s) => s.id)).size, 10);

  assert.deepEqual(WHAT_BUILT_THIS_PLACE, [
    "Ender's Game",
    'Watership Down',
    'Binary Search Trees',
    'Brandon Sanderson',
    'Patrick Rothfuss',
    'Justin Cronin',
    'The Legend of Zelda',
    'Kingdom Hearts',
  ]);

  assert.deepEqual(SHELF_OF_SOMEDAY, [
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
  ]);

  const seededNames = SEEDED_GUESTBOOK_ENTRIES.map((e) => e.name);
  assert.deepEqual(seededNames, ['Zombie Cid', 'Boyd Edwards', 'Drunk Goblin']);
});

test('normalizeGuestbookEntryInput trims, validates lengths, and sanitizes sigil', () => {
  const empty = normalizeGuestbookEntryInput({ name: '   ', note: 'hi', sigil: 'key' });
  assert.equal(empty.ok, false);

  const tooLongName = normalizeGuestbookEntryInput({
    name: 'x'.repeat(GUESTBOOK_MAX_NAME_LENGTH + 1),
    note: '',
    sigil: 'key',
  });
  assert.equal(tooLongName.ok, false);

  const tooLongNote = normalizeGuestbookEntryInput({
    name: 'Ada',
    note: 'y'.repeat(GUESTBOOK_MAX_NOTE_LENGTH + 1),
    sigil: 'key',
  });
  assert.equal(tooLongNote.ok, false);

  const valid = normalizeGuestbookEntryInput({
    name: '  Aria   Vance  ',
    note: '  Loved the   candle   flicker! ',
    sigil: 'not-a-sigil',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.value.name, 'Aria Vance');
    assert.equal(valid.value.note, 'Loved the candle flicker!');
    assert.equal(valid.value.sigil, 'key');
  }
});

test('mergeGuestbookEntries keeps visitor entries newest-first above seeded archive entries', () => {
  const merged = mergeGuestbookEntries([
    {
      id: 'entry-older',
      name: 'First',
      note: '',
      sigil: 'quill',
      createdAt: '2026-04-01T10:00:00.000Z',
    },
    {
      id: 'entry-newer',
      name: 'Second',
      note: 'Hello!',
      sigil: 'owl',
      createdAt: '2026-05-01T10:00:00.000Z',
    },
    {
      id: 'seed-zombie-cid',
      name: 'Zombie Cid',
      note: 'Five stars for the braised ramen. Still trying to remember where I left my jaw.',
      sigil: 'book',
      createdAt: '2026-01-14T18:30:00.000Z',
      seeded: true,
    },
  ]);

  assert.equal(merged.length, 5);
  assert.equal(merged[0].name, 'Second');
  assert.equal(merged[1].name, 'First');
  assert.equal(merged[2].seeded, true);
  assert.equal(formatLedgerDate('2026-05-01T10:00:00.000Z'), 'May 1, 2026');
});

test('createVaultGuestbookService persists entries locally and keeps seeded defaults', async () => {
  const storage = createMemoryStorage();
  const service = createVaultGuestbookService({ endpointUrl: null, storage });
  assert.equal(service.mode, 'local');

  const initial = await service.load();
  assert.equal(initial.mode, 'local');
  assert.equal(initial.entries.length, 3);

  const submitted = await service.submit({
    name: 'Elena',
    note: 'Cracked 4-2-7 without peeking!',
    sigil: 'compass',
  });
  assert.equal(submitted.ok, true);
  if (submitted.ok) {
    assert.equal(submitted.entries.length, 4);
    assert.equal(submitted.entries[0].name, 'Elena');
    assert.equal(submitted.entries[0].sigil, 'compass');
  }

  // Fresh service instance backed by same storage reloads the persisted signature
  const reloadedService = createVaultGuestbookService({ endpointUrl: null, storage });
  const reloaded = await reloadedService.load();
  assert.equal(reloaded.entries.length, 4);
  assert.equal(reloaded.entries[0].name, 'Elena');
});

test('remote guestbook adapter uses env endpoint and falls back cleanly on error', async () => {
  assert.equal(resolveGuestbookEndpoint(''), null);
  assert.equal(resolveGuestbookEndpoint('javascript:alert(1)'), null);
  assert.equal(resolveGuestbookEndpoint('/api/guestbook'), '/api/guestbook');
  assert.equal(resolveGuestbookEndpoint('https://example.com/ledger'), 'https://example.com/ledger');

  const storage = createMemoryStorage();
  const remoteEntries: unknown[] = [];
  const mockFetch = async (_url: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'POST' && typeof init.body === 'string') {
      remoteEntries.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ entries: remoteEntries }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ entries: remoteEntries }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const remoteService = createVaultGuestbookService({
    endpointUrl: 'https://example.com/ledger',
    storage,
    fetchFn: mockFetch as typeof fetch,
  });
  assert.equal(remoteService.mode, 'remote');

  const saved = await remoteService.submit({ name: 'Marcus', note: 'Shared!', sigil: 'gear' });
  assert.equal(saved.ok, true);
  if (saved.ok) {
    assert.equal(saved.mode, 'remote');
    assert.equal(saved.usedFallback, false);
    assert.equal(saved.entries[0].name, 'Marcus');
  }

  // Simulated network failure falls back gracefully to localStorage
  const failingService = createVaultGuestbookService({
    endpointUrl: 'https://example.com/down',
    storage,
    fetchFn: (async () => {
      throw new Error('offline');
    }) as typeof fetch,
  });
  const fallbackLoad = await failingService.load();
  assert.equal(fallbackLoad.usedFallback, true);
  assert.equal(fallbackLoad.mode, 'local');
  assert.equal(fallbackLoad.entries[0].name, 'Marcus');
});
