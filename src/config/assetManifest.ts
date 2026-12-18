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
    hiddenSafe: string;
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
    foyer: { midground: './assets/Foyer.jpg.jpeg', foreground: null },
    arcade: { midground: './assets/Arcade%20with%20map.jpg.jpeg', foreground: null },
    theater: { midground: './assets/theater.jpeg', foreground: null },
    library: { midground: './assets/library_mid.jpeg', foreground: null },
  },
  media: {
    realPortrait: './assets/portfolio.jpg',
    cookbookPhoto: null,
    resumePdf: './assets/Jeremy%20Offutt%20resume.pdf',
    theaterVideoEmbedUrl: null,
    hiddenSafe: './assets/safe1.jpeg',
  },
  builds: {
    pongEmbedUrl: null,
  },
};
