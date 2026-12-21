/**
 * Extensible Manor Inventory state & collectible registry.
 * Add new collectibles to INVENTORY_ITEMS to surface them automatically
 * in the Inventory drawer/modal and top-bar count.
 */

import { readSeenSecretPassages, SECRET_PROMPTS_STORAGE_KEY } from './diorama';
import type { RoomRouteId } from './router';

export type InventoryItemId = 'secret-passage' | 'clue';

export interface InventoryItemDefinition {
  id: InventoryItemId;
  label: string;
  category: string;
  collectedDescription: string;
  lockedDescription: string;
  action?: {
    label: string;
    route: RoomRouteId;
    projectId: string;
  };
}

export const INVENTORY_ITEMS: readonly InventoryItemDefinition[] = [
  {
    id: 'secret-passage',
    label: 'Secret Passage',
    category: 'Discovery',
    collectedDescription:
      'A concealed passage between wings of the manor has been uncovered.',
    lockedDescription:
      'Hidden passageways connect certain wings of the manor.',
  },
  {
    id: 'clue',
    label: 'Clue',
    category: 'Cipher Note',
    collectedDescription:
      'Recovered coded paper scrap from the Grand Library. Unlocks the Rotor Machine clue decoder.',
    lockedDescription:
      'A coded scrap of paper may be tucked somewhere in the manor.',
    action: {
      label: 'Open Rotor Machine',
      route: 'arcade',
      projectId: 'enigma-simulator',
    },
  },
];

export const INVENTORY_STORAGE_KEY = 'wondergrok_inventory_v1';
export const LEGACY_LIBRARY_CLUE_STORAGE_KEY = 'wondergrok-library-clue-collected';

export interface InventoryState {
  /** Generic map of collected item IDs so new collectibles require no schema migration. */
  collected: Record<string, boolean>;
  /** Keys of individual secret passages discovered (e.g. "library->arcade"). */
  discoveredPassages: string[];
  /** Convenience flags synchronized with `collected`. */
  hasSecretPassage: boolean;
  hasClue: boolean;
}

export interface InventoryItemView extends InventoryItemDefinition {
  isCollected: boolean;
  detailText: string;
}

export function createEmptyInventoryState(): InventoryState {
  return {
    collected: {},
    discoveredPassages: [],
    hasSecretPassage: false,
    hasClue: false,
  };
}

function withDerivedFlags(
  collected: Record<string, boolean>,
  discoveredPassages: string[]
): InventoryState {
  const uniquePassages = Array.from(new Set(discoveredPassages.filter(Boolean)));
  const hasSecretPassage = Boolean(collected['secret-passage']) || uniquePassages.length > 0;
  const hasClue = Boolean(collected.clue);
  const nextCollected: Record<string, boolean> = {
    ...collected,
    'secret-passage': hasSecretPassage,
    clue: hasClue,
  };
  return {
    collected: nextCollected,
    discoveredPassages: uniquePassages,
    hasSecretPassage,
    hasClue,
  };
}

export function collectInventoryItem(
  state: InventoryState,
  itemId: InventoryItemId | string
): InventoryState {
  if (state.collected[itemId]) {
    return state;
  }
  return withDerivedFlags(
    { ...state.collected, [itemId]: true },
    state.discoveredPassages
  );
}

export function recordSecretPassageDiscovery(
  state: InventoryState,
  passageKey: string
): InventoryState {
  const normalized = passageKey.trim();
  if (!normalized) return state;
  if (state.discoveredPassages.includes(normalized) && state.hasSecretPassage) {
    return state;
  }
  return withDerivedFlags(
    { ...state.collected, 'secret-passage': true },
    [...state.discoveredPassages, normalized]
  );
}

export function isInventoryItemCollected(
  state: InventoryState,
  itemId: string
): boolean {
  if (itemId === 'secret-passage') return state.hasSecretPassage;
  if (itemId === 'clue') return state.hasClue;
  return Boolean(state.collected[itemId]);
}

export function countCollectedInventoryItems(
  state: InventoryState,
  items: readonly InventoryItemDefinition[] = INVENTORY_ITEMS
): number {
  return items.reduce(
    (count, item) => count + (isInventoryItemCollected(state, item.id) ? 1 : 0),
    0
  );
}

export function getInventoryItemViews(
  state: InventoryState,
  items: readonly InventoryItemDefinition[] = INVENTORY_ITEMS
): InventoryItemView[] {
  return items.map((item) => {
    const isCollected = isInventoryItemCollected(state, item.id);
    let detailText = isCollected ? item.collectedDescription : item.lockedDescription;
    if (isCollected && item.id === 'secret-passage' && state.discoveredPassages.length > 1) {
      detailText = `${state.discoveredPassages.length} concealed passages uncovered between wings of the manor.`;
    }
    return {
      ...item,
      isCollected,
      detailText,
    };
  });
}

export function parseStoredInventoryState(
  rawJson: string | null,
  legacyClueCollected = false,
  legacyPassages: readonly string[] = []
): InventoryState {
  let collected: Record<string, boolean> = {};
  let discoveredPassages: string[] = [...legacyPassages];

  if (rawJson) {
    try {
      const parsed: unknown = JSON.parse(rawJson);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const record = parsed as Record<string, unknown>;
        if (
          record.collected &&
          typeof record.collected === 'object' &&
          !Array.isArray(record.collected)
        ) {
          for (const [key, value] of Object.entries(
            record.collected as Record<string, unknown>
          )) {
            if (typeof value === 'boolean') {
              collected[key] = value;
            }
          }
        }
        if (Array.isArray(record.discoveredPassages)) {
          discoveredPassages = [
            ...discoveredPassages,
            ...record.discoveredPassages.filter(
              (entry): entry is string => typeof entry === 'string' && entry.length > 0
            ),
          ];
        }
      }
    } catch {
      // Ignore malformed JSON and fall back to legacy flags
    }
  }

  if (legacyClueCollected) {
    collected = { ...collected, clue: true };
  }

  return withDerivedFlags(collected, discoveredPassages);
}

export function readInventoryState(): InventoryState {
  if (typeof window === 'undefined') {
    return createEmptyInventoryState();
  }
  try {
    const raw = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    const legacyClue =
      window.localStorage.getItem(LEGACY_LIBRARY_CLUE_STORAGE_KEY) === 'true';
    const legacyPassages = Array.from(readSeenSecretPassages());
    return parseStoredInventoryState(raw, legacyClue, legacyPassages);
  } catch {
    return createEmptyInventoryState();
  }
}

export function writeInventoryState(state: InventoryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      INVENTORY_STORAGE_KEY,
      JSON.stringify({
        collected: state.collected,
        discoveredPassages: state.discoveredPassages,
      })
    );
    if (state.hasClue) {
      window.localStorage.setItem(LEGACY_LIBRARY_CLUE_STORAGE_KEY, 'true');
    }
    if (state.discoveredPassages.length > 0) {
      const existingRaw = window.localStorage.getItem(SECRET_PROMPTS_STORAGE_KEY);
      const merged = new Set<string>(state.discoveredPassages);
      if (existingRaw) {
        try {
          const parsed: unknown = JSON.parse(existingRaw);
          if (Array.isArray(parsed)) {
            for (const entry of parsed) {
              if (typeof entry === 'string' && entry) merged.add(entry);
            }
          }
        } catch {
          // Ignore malformed legacy array
        }
      }
      window.localStorage.setItem(
        SECRET_PROMPTS_STORAGE_KEY,
        JSON.stringify(Array.from(merged))
      );
    }
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}
