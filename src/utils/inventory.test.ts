import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectInventoryItem,
  countCollectedInventoryItems,
  createEmptyInventoryState,
  getInventoryItemViews,
  INVENTORY_ITEMS,
  isInventoryItemCollected,
  parseStoredInventoryState,
  recordSecretPassageDiscovery,
} from './inventory';

test('INVENTORY_ITEMS exposes Secret Passage and Clue in order', () => {
  assert.deepEqual(
    INVENTORY_ITEMS.map((item) => item.label),
    ['Secret Passage', 'Clue']
  );
});

test('collectInventoryItem updates flags immutably and counts collected items', () => {
  const empty = createEmptyInventoryState();
  assert.equal(countCollectedInventoryItems(empty), 0);
  assert.equal(empty.hasSecretPassage, false);
  assert.equal(empty.hasClue, false);

  const withClue = collectInventoryItem(empty, 'clue');
  assert.equal(empty.hasClue, false);
  assert.equal(withClue.hasClue, true);
  assert.equal(withClue.hasSecretPassage, false);
  assert.equal(countCollectedInventoryItems(withClue), 1);

  const withBoth = recordSecretPassageDiscovery(withClue, 'library->arcade');
  assert.equal(withBoth.hasSecretPassage, true);
  assert.equal(withBoth.hasClue, true);
  assert.deepEqual(withBoth.discoveredPassages, ['library->arcade']);
  assert.equal(countCollectedInventoryItems(withBoth), 2);

  // Adding a second passage keeps count at 2 items and updates detail text
  const withTwoPassages = recordSecretPassageDiscovery(withBoth, 'arcade->library');
  assert.equal(countCollectedInventoryItems(withTwoPassages), 2);
  const views = getInventoryItemViews(withTwoPassages);
  assert.match(views[0].detailText, /2 concealed passages/);
});

test('parseStoredInventoryState merges legacy clue and secret passage records cleanly', () => {
  const parsed = parseStoredInventoryState(
    JSON.stringify({ collected: { 'future-relic': true }, discoveredPassages: [] }),
    true,
    ['library->arcade']
  );
  assert.equal(parsed.hasClue, true);
  assert.equal(parsed.hasSecretPassage, true);
  assert.equal(isInventoryItemCollected(parsed, 'future-relic'), true);
  assert.deepEqual(parsed.discoveredPassages, ['library->arcade']);
});

test('parseStoredInventoryState handles malformed JSON safely', () => {
  const parsed = parseStoredInventoryState('{bad json', false, []);
  assert.equal(parsed.hasClue, false);
  assert.equal(parsed.hasSecretPassage, false);
  assert.equal(countCollectedInventoryItems(parsed), 0);
});
