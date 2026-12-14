export type RoomKey = 'foyer' | 'arcade' | 'theater' | 'library';

export interface RoomAssetSlots {
  midground: string | null;
  foreground: string | null;
}

export interface AssetManifest {
  rooms: Record<RoomKey, RoomAssetSlots>;
  media: {
    realPortrait: string | null;
    cookbookPhoto: string | null;
    resumePdf: string | null;
    theaterVideoEmbedUrl: string | null;
  };
  builds: {
    pongEmbedUrl: string | null;
  };
}

/**
 * Centralized Phase 1 Asset & Media Placeholder Contract.
 * Drop real asset URLs or paths into these entries in later sprints
 * without refactoring any room or folio components.
 */
export const ASSET_MANIFEST: AssetManifest = {
  rooms: {
    foyer: { midground: null, foreground: null },
    arcade: { midground: null, foreground: null },
    theater: { midground: null, foreground: null },
    library: { midground: './assets/library_mid.jpeg', foreground: null },
  },
  media: {
    realPortrait: null,
    cookbookPhoto: null,
    resumePdf: null,
    theaterVideoEmbedUrl: null,
  },
  builds: {
    pongEmbedUrl: null,
  },
};
