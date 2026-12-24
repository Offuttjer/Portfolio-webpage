import type { RoomRouteId } from '../utils/router';
import {
  AMALEKI_GRAPHIC_NOVEL_FALLBACK,
  COOKBOOK_FALLBACK,
  DRAGONS_DICE_ROLLS_FALLBACK,
  ENIGMA_DESCRIPTION_FALLBACK,
  FOR_SALE_FALLBACK,
  FORGETFUL_LITTLE_SEEDLINGS_FALLBACK,
  HIGH_HOPES_FALLBACK,
  KIVU_FICTION_FALLBACK,
  PONG_DESCRIPTION_FALLBACK,
  RANDOM_LAND_GENERATOR_FALLBACK,
  SNARKY_POETRY_GENERATOR_FALLBACK,
  THE_MADE_MAID_FALLBACK,
  XR_SPATIAL_PROTOTYPES_FALLBACK,
} from '../utils/folioMarkdown';
import { LIBRARY_CLUE_CODED_TEXT, SAFE_COMBINATION } from '../utils/safeLock';

export interface RoomLayerPlaceholder {
  filename: string;
  layerType: 'midground' | 'foreground';
  description: string;
}

export interface DiegeticHitbox {
  left: number; // percentage 0..100
  top: number; // percentage 0..100
  width: number; // percentage 0..100
  height: number; // percentage 0..100
  zIndex?: number;
  borderRadius?: string;
}

export interface ProjectPlaceholderSlot {
  id: string;
  room: RoomRouteId;
  hotspotLabel: string;
  placeholderTag: string;
  title: string;
  subtitle: string;
  speedrunCategory: 'games-cs' | 'xr-theater' | 'writing-craft' | null;
  summary: string;
  embedSlotId?: string;
  expectedAssets: string[];
  plannedElements: string[];
  position: {
    x: number; // percentage 0..100
    y: number; // percentage 0..100
  };
  hitbox?: DiegeticHitbox;
  hiddenFromStage?: boolean;
  visualVariant?: 'gold-plaque';
  plaqueText?: string;
  plaqueTextAssetUrl?: string;
  scrapText?: string;
  scrapTextAssetUrl?: string;
  markdownAssetUrl?: string;
  markdownFallback?: string;
  previewImageUrl?: string;
  previewImageAlt?: string;
  galleryAfterDescription?: boolean;
  galleryColumns?: 2 | 3;
  galleryImages?: Array<{
    src: string;
    alt: string;
    caption?: string;
    wide?: boolean;
  }>;
  externalLinks?: Array<{
    label: string;
    url: string | null;
  }>;
  codeUrl?: string;
  storyAssetUrl?: string;
  storySection?: {
    label: string;
    title: string;
    paragraphs?: string[];
    signoff?: string[];
    placeholderNote?: string;
  };
  vaultClue?: {
    digit: string;
    hint?: string;
  };
  kind: 'project' | 'safe-stub' | 'plaque' | 'clue-scrap' | 'bio-folio';
}

export interface DoorwayLink {
  target: RoomRouteId;
  label: string;
  hoverLabel?: string;
  doorLabel?: string;
  wingNote: string;
  emoji: string;
  position: {
    x: number;
    y: number;
  };
  hitbox?: DiegeticHitbox;
  requiredClicks?: number;
  activationMode?: 'click' | 'multi-click' | 'circle-trace';
  circleTraceTargetDeg?: number;
  confirmPrompt?: string;
  ariaLabel?: string;
  glowStyle?: 'gold' | 'door' | 'ember';
  hideTooltip?: boolean;
  isSecret?: boolean;
}

export interface SecretSequenceNode {
  id: string;
  label: string;
  ariaLabel: string;
  hitbox: DiegeticHitbox;
}

export interface SecretSequenceConfig {
  order: string[];
  unlockHotspotId: string;
  nodes: SecretSequenceNode[];
}

export type AmbientPropKind = 'candle' | 'goblin' | 'goblin-mug' | 'fireplace' | 'window';

export interface AmbientEasterEgg {
  id: string;
  kind: AmbientPropKind;
  label: string;
  ariaLabel: string;
  hitbox: DiegeticHitbox;
  quips?: string[];
  allowRareShatter?: boolean;
}

export interface RoomConfig {
  id: RoomRouteId;
  navEmoji: string;
  navLabel: string;
  wingKicker: string;
  roomTitle: string;
  midground: RoomLayerPlaceholder;
  foreground: RoomLayerPlaceholder;
  hotspots: ProjectPlaceholderSlot[];
  doorways?: DoorwayLink[];
  secretSequence?: SecretSequenceConfig;
  ambientProps?: AmbientEasterEgg[];
}

export const ROOM_CONFIGS: Record<RoomRouteId, RoomConfig> = {
  foyer: {
    id: 'foyer',
    navEmoji: '🏛️',
    navLabel: 'Foyer',
    wingKicker: 'Identity & Secrets',
    roomTitle: 'The Grand Foyer',
    midground: {
      filename: 'foyer_mid.webp',
      layerType: 'midground',
      description: 'Main 16:9 candlelit foyer painting layer.',
    },
    foreground: {
      filename: 'foyer_fg.png',
      layerType: 'foreground',
      description: 'Foreground mahogany archway & velvet drapes cutout layer.',
    },
    hotspots: [
      {
        id: 'bio-resume-folio',
        room: 'foyer',
        hotspotLabel: 'Ornate Portrait',
        placeholderTag: 'Identity & Credentials',
        title: 'Jeremy Offutt — Bio, Resume & Contact Folio',
        subtitle:
          'Computer Science (4.0 GPA) · Interactive Systems, Game & XR Design, Immersive Theater & Writing',
        speedrunCategory: null,
        summary:
          "I build interactive worlds, systems, and live experiences at the crossroads of computer science, game and XR design, stagecraft, and narrative storytelling. Pursuing a B.S. in Computer Science at Arizona State University (4.0 GPA), my background spans C, C++, Java, Python, Scheme, and Unity alongside stage management, 360-degree immersive theater (Forgetful Little Seedlings at ASU's MIX Center), tabletop RPG design (Dragons and Dice Rolls), and short fiction/nonfiction writing.",
        expectedAssets: ['portfolio.jpg', 'Jeremy Offutt resume.pdf'],
        plannedElements: [],
        position: { x: 50, y: 57 },
        hitbox: {
          left: 46,
          top: 49,
          width: 8.5,
          height: 20,
          zIndex: 18,
          borderRadius: '6%',
        },
        kind: 'bio-folio',
      },
      {
        id: 'hidden-safe-stub',
        room: 'foyer',
        hotspotLabel: 'Hidden Wall Safe',
        placeholderTag: '[HIDDEN VAULT · 3-DIAL COMBINATION SAFE]',
        title: 'The Hidden Wall Safe',
        subtitle: 'Behind the Ornate Portrait · Spin All Three Brass Dials (0–9)',
        speedrunCategory: null,
        summary:
          'Turn each of the three brass combination dials (0–9) to unlock the iron vault and reveal the Fablewright Manor Easter Egg folio.',
        expectedAssets: ['safe1.jpeg', 'Easter Egg Folio reward content'],
        plannedElements: [
          'Interactive 3-dial brass combination wheel (0–9 per dial)',
          'Automatic tumbler unlock into the Easter Egg Folio page',
        ],
        position: { x: 78, y: 38 },
        hiddenFromStage: true,
        kind: 'safe-stub',
      },
      {
        id: 'blue-armor-plaque',
        room: 'foyer',
        hotspotLabel: 'Armor Plaque',
        placeholderTag: 'THE AZURE KNIGHT · PEDESTAL PLAQUE',
        title: 'The Azure Suit of Armor',
        subtitle: 'Engraved Brass Nameplate · Blue Armor Pedestal',
        speedrunCategory: null,
        summary:
          'A small antiqued brass nameplate inset into the carved wooden pedestal beneath the blue suit of armor.',
        expectedAssets: ['public/assets/plaque text'],
        plannedElements: [],
        plaqueText:
          "First wake the shade he loves the most, then the other knight of steel,\nAnd end upon the maker's gaze to break the painted seal.",
        plaqueTextAssetUrl: './assets/plaque%20text',
        visualVariant: 'gold-plaque',
        position: { x: 41.7, y: 72.6 },
        hitbox: {
          left: 39.7,
          top: 70.8,
          width: 4.0,
          height: 3.6,
          zIndex: 19,
          borderRadius: '8%',
        },
        kind: 'plaque',
      },
    ],
    doorways: [
      {
        target: 'library',
        label: 'The Grand Library',
        doorLabel: 'Left Stone Archway',
        wingNote: 'Wing III · Writing & Tactile Craft',
        emoji: '📚',
        position: { x: 14, y: 60 },
        hitbox: {
          left: 7,
          top: 42,
          width: 14.5,
          height: 39,
          zIndex: 14,
          borderRadius: '48% 48% 4% 4%',
        },
      },
      {
        target: 'theater',
        label: 'The Black Box Theater',
        doorLabel: 'Balcony Archway',
        wingNote: 'Wing II · XR & Immersive Media',
        emoji: '🎭',
        position: { x: 30, y: 24.5 },
        hitbox: {
          left: 25.5,
          top: 12,
          width: 9,
          height: 22,
          zIndex: 15,
          borderRadius: '48% 48% 4% 4%',
        },
      },
      {
        target: 'arcade',
        label: 'The Arcane Arcade',
        doorLabel: 'Carved Oak Door',
        wingNote: 'Wing I · Clockwork Parlor & Code',
        emoji: '🕹️',
        position: { x: 90, y: 66.5 },
        hitbox: {
          left: 83.5,
          top: 33.5,
          width: 12.5,
          height: 58.5,
          zIndex: 15,
          borderRadius: '48% 48% 4% 4%',
        },
      },
    ],
    secretSequence: {
      order: ['blue-armor', 'gold-armor', 'bio-resume-folio'],
      unlockHotspotId: 'hidden-safe-stub',
      nodes: [
        {
          id: 'gold-armor',
          label: 'Gold Armor',
          ariaLabel: 'Gold suit of armor',
          hitbox: {
            left: 26,
            top: 48,
            width: 6.5,
            height: 23.5,
            zIndex: 16,
            borderRadius: '18% 18% 6% 6%',
          },
        },
        {
          id: 'blue-armor',
          label: 'Blue Armor',
          ariaLabel: 'Blue suit of armor',
          hitbox: {
            left: 38,
            top: 49,
            width: 6,
            height: 20,
            zIndex: 16,
            borderRadius: '18% 18% 6% 6%',
          },
        },
      ],
    },
    ambientProps: [
      // Flickering candles & sconces
      {
        id: 'foyer-candle-left-arch',
        kind: 'candle',
        label: 'Wall Candle',
        ariaLabel: 'Flicker wall candle beside left archway',
        hitbox: { left: 4.5, top: 40, width: 3.2, height: 10.5, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'foyer-candle-armor',
        kind: 'candle',
        label: 'Sconce Candle',
        ariaLabel: 'Flicker sconce candle beside gold armor',
        hitbox: { left: 22.8, top: 45, width: 2.9, height: 9.5, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'foyer-candle-balcony-left',
        kind: 'candle',
        label: 'Balcony Sconce',
        ariaLabel: 'Flicker upper balcony sconce',
        hitbox: { left: 18.6, top: 9.2, width: 2.9, height: 9, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'foyer-candle-balcony-mid',
        kind: 'candle',
        label: 'Balcony Candle',
        ariaLabel: 'Flicker balcony candle beside the goblin',
        hitbox: { left: 37.8, top: 21.5, width: 2.8, height: 8, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'foyer-candle-chandelier',
        kind: 'candle',
        label: 'Grand Chandelier',
        ariaLabel: 'Flicker central brass chandelier',
        hitbox: { left: 43.2, top: 9.5, width: 13.0, height: 14.5, zIndex: 17, borderRadius: '42%' },
      },
      {
        id: 'foyer-candle-stairs',
        kind: 'candle',
        label: 'Stairwell Sconce',
        ariaLabel: 'Flicker stairwell wall sconce',
        hitbox: { left: 70.6, top: 29.5, width: 3.5, height: 8.5, zIndex: 17, borderRadius: '40%' },
      },
      // Clickable stone & balcony goblins
      {
        id: 'foyer-goblin-far-left',
        kind: 'goblin',
        label: 'Rafter Goblin',
        ariaLabel: 'Poke mischievous rafter goblin on the left',
        hitbox: { left: 3.2, top: 7.5, width: 5.8, height: 16.5, zIndex: 18, borderRadius: '30%' },
        quips: ['Hehehe!', 'Watch the beams!', 'Psst! Check the armor.'],
      },
      {
        id: 'foyer-goblin-arch-left',
        kind: 'goblin',
        label: 'Balcony Goblin',
        ariaLabel: 'Poke balcony archway goblin',
        hitbox: { left: 22.8, top: 1.5, width: 4.4, height: 13, zIndex: 18, borderRadius: '30%' },
        quips: ['*skitter*', 'Upstairs holds secrets!', 'Hee!'],
      },
      {
        id: 'foyer-goblin-mug',
        kind: 'goblin-mug',
        label: 'Mug Goblin',
        ariaLabel: 'Toast the mug-holding balcony goblin',
        hitbox: { left: 34.0, top: 13.2, width: 4.3, height: 12.8, zIndex: 18, borderRadius: '30%' },
        quips: [
          'Cheers, traveler!',
          'To zero bugs!',
          'Bottoms up!',
          'A pint before the vault?',
        ],
      },
      {
        id: 'foyer-goblin-mid-shadow',
        kind: 'goblin',
        label: 'Shadow Goblin',
        ariaLabel: 'Poke shy goblin near the chandelier',
        hitbox: { left: 41.8, top: 19.5, width: 3.4, height: 9.5, zIndex: 18, borderRadius: '30%' },
        quips: ['*eep!*', 'Wasn’t me!', 'Did you see that?'],
      },
      {
        id: 'foyer-goblin-stairs-right',
        kind: 'goblin',
        label: 'Stair Goblin',
        ariaLabel: 'Poke goblin perched above the stairs',
        hitbox: { left: 76.2, top: 19.5, width: 5.0, height: 10.5, zIndex: 18, borderRadius: '30%' },
        quips: ['Mind the steps!', 'Tapping works wonders.', '*cackle*'],
      },
      {
        id: 'foyer-goblin-far-right',
        kind: 'goblin',
        label: 'Doorway Goblin',
        ariaLabel: 'Poke grinning goblin perched on the right beam',
        hitbox: { left: 87.5, top: 1.2, width: 6.5, height: 16.5, zIndex: 18, borderRadius: '30%' },
        quips: ['Arcade’s that way!', 'Nice hat!', '*snicker*'],
      },
      // Arched Gothic stairwell window
      {
        id: 'foyer-window-stairs',
        kind: 'window',
        label: 'Gothic Window',
        ariaLabel: 'Tap the arched stairwell window',
        hitbox: { left: 58.6, top: 10.5, width: 8.6, height: 25.5, zIndex: 14, borderRadius: '46% 46% 6% 6%' },
        allowRareShatter: true,
        quips: ['*tap, tap*', 'Drafty tonight…', '*latch rattle*'],
      },
    ],
  },

  arcade: {
    id: 'arcade',
    navEmoji: '🕹️',
    navLabel: 'Arcade',
    wingKicker: 'Wing I · Clockwork Parlor & Code',
    roomTitle: 'The Arcane Arcade',
    midground: {
      filename: 'arcade_mid.webp',
      layerType: 'midground',
      description: 'Main 16:9 mahogany-and-brass game parlor painting (no Tron neon).',
    },
    foreground: {
      filename: 'arcade_fg.png',
      layerType: 'foreground',
      description: 'Foreground timber beam & hanging lanterns cutout layer.',
    },
    hotspots: [
      {
        id: 'pong-cabinet',
        room: 'arcade',
        hotspotLabel: 'Pong Cabinet',
        placeholderTag: 'WING I · ARCANE ARCADE',
        title: 'Pong & Quad Pong',
        subtitle: '',
        speedrunCategory: 'games-cs',
        summary:
          'Classic Pong built from scratch in Python (3.12) and Pygame (2.6) without a tutorial, paired with a four-sided survival variant called Quad Pong and an engineering post-mortem.',
        embedSlotId: 'pong-embed-slot',
        expectedAssets: ['public/assets/Pong Description.md'],
        plannedElements: [],
        markdownAssetUrl: './assets/Pong%20Description.md',
        markdownFallback: PONG_DESCRIPTION_FALLBACK,
        codeUrl: 'https://github.com/Offuttjer/Pong',
        vaultClue: {
          digit: String(SAFE_COMBINATION[0]),
        },
        position: { x: 20, y: 44 },
        hitbox: {
          left: 24.5,
          top: 36.5,
          width: 13.8,
          height: 41.5,
          zIndex: 18,
          borderRadius: '14% 14% 4% 4%',
        },
        kind: 'project',
      },
      {
        id: 'brick-breaker-cabinet',
        room: 'arcade',
        hotspotLabel: 'Brick Breaker Cabinet',
        placeholderTag: '[PROJECT PLACEHOLDER: Brick Breaker WIP Devlog]',
        title: 'Brick Breaker WIP Devlog',
        subtitle: 'Work-in-Progress Cabinet · Devlog & Source',
        speedrunCategory: 'games-cs',
        summary:
          'Work-in-progress status folio with milestone devlog entries and GitHub repository link placeholder.',
        expectedAssets: ['WIP status card', 'Devlog notes', 'GitHub link'],
        plannedElements: [
          'Work-in-progress milestone status card',
          'Design & systems iteration devlog slot',
          'GitHub repository link placeholder',
        ],
        position: { x: 41, y: 48 },
        hitbox: {
          left: 37.8,
          top: 39,
          width: 11.2,
          height: 34.5,
          zIndex: 15,
          borderRadius: '12% 12% 4% 4%',
        },
        kind: 'project',
      },
      {
        id: 'random-land-generator',
        room: 'arcade',
        hotspotLabel: "Cartographer's Light-Table",
        placeholderTag: 'WING I · ARCANE ARCADE',
        title: 'Random Land Generator',
        subtitle: '',
        speedrunCategory: 'games-cs',
        summary:
          'A C++ particle-deposition terrain generator that normalizes elevation grids, renders ASCII previews, and encodes full-color .bmp biome maps from scratch.',
        expectedAssets: ['public/assets/Random Land Generator.md', 'public/assets/land_map.png'],
        plannedElements: [],
        markdownAssetUrl: './assets/Random%20Land%20Generator.md',
        markdownFallback: RANDOM_LAND_GENERATOR_FALLBACK,
        previewImageUrl: './assets/land_map.png',
        previewImageAlt: 'Procedural terrain biome map generated as a full-color BMP by Random Land Generator',
        codeUrl: 'https://github.com/Offuttjer/Random-Land-generator',
        position: { x: 63, y: 42 },
        hitbox: {
          left: 25.5,
          top: 72,
          width: 38.5,
          height: 28,
          zIndex: 22,
          borderRadius: '14% 14% 2% 2%',
        },
        kind: 'project',
      },
      {
        id: 'enigma-simulator',
        room: 'arcade',
        hotspotLabel: 'Cipher Desk',
        placeholderTag: 'WING I · ARCANE ARCADE',
        title: 'Rotor Machine (CSE 240)',
        subtitle: '',
        speedrunCategory: 'games-cs',
        summary:
          'Two-wheel, Enigma-inspired rotor cipher built in C++ for CSE 240—paired with an interactive browser rotor machine.',
        expectedAssets: [],
        plannedElements: [],
        markdownAssetUrl: './assets/enigma_description.md',
        markdownFallback: ENIGMA_DESCRIPTION_FALLBACK,
        position: { x: 82, y: 54 },
        hitbox: {
          left: 79,
          top: 55.5,
          width: 20.5,
          height: 26.5,
          zIndex: 22,
          borderRadius: '14% 6% 4% 4%',
        },
        kind: 'project',
      },
      {
        id: 'snarky-poetry-generator',
        room: 'arcade',
        hotspotLabel: 'Rolled Scrolls',
        placeholderTag: 'WING I · ARCANE ARCADE',
        title: 'Sophisticated Snarky Poetry Generator',
        subtitle: '',
        speedrunCategory: 'games-cs',
        summary:
          'A playful Python experiment pairing nltk part-of-speech tagging and theme inversions with the OpenAI API inside a tkinter GUI to generate structured, snarky verse.',
        expectedAssets: ['public/assets/snarky poetry generator.md'],
        plannedElements: [],
        markdownAssetUrl: './assets/snarky%20poetry%20generator.md',
        markdownFallback: SNARKY_POETRY_GENERATOR_FALLBACK,
        codeUrl: 'https://github.com/Offuttjer/poetry',
        position: { x: 94.8, y: 91.2 },
        hitbox: {
          left: 90.0,
          top: 83.0,
          width: 9.8,
          height: 16.5,
          zIndex: 24,
          borderRadius: '14% 14% 4% 4%',
        },
        kind: 'project',
      },
    ],
    doorways: [
      {
        target: 'foyer',
        label: 'Grand Foyer',
        doorLabel: 'Carved Oak Door',
        wingNote: 'Identity & Secrets',
        emoji: '🏛️',
        position: { x: 13.5, y: 57 },
        hitbox: {
          left: 6.5,
          top: 28,
          width: 14,
          height: 59,
          zIndex: 14,
          borderRadius: '48% 48% 4% 4%',
        },
      },
      {
        target: 'theater',
        label: 'Black Box Theater',
        doorLabel: 'Crimson-Draped Stone Archway',
        wingNote: 'Wing II · XR & Immersive Media',
        emoji: '🎭',
        position: { x: 78.5, y: 51 },
        hitbox: {
          left: 71.5,
          top: 31,
          width: 14.5,
          height: 40.5,
          zIndex: 12,
          borderRadius: '48% 48% 4% 4%',
        },
      },
      {
        target: 'library',
        label: 'The Grand Library',
        doorLabel: 'Stone Fireplace Secret Passage',
        wingNote: 'Wing III · Writing & Tactile Craft',
        emoji: '🔥',
        position: { x: 59.75, y: 58.75 },
        hitbox: {
          left: 50.5,
          top: 44,
          width: 18.5,
          height: 29.5,
          zIndex: 14,
          borderRadius: '14% 14% 6% 6%',
        },
        activationMode: 'circle-trace',
        circleTraceTargetDeg: 680,
        confirmPrompt: 'You Found a Secret Passage! Enter?',
        ariaLabel: 'Stone fireplace hearth',
        glowStyle: 'ember',
        hideTooltip: true,
        isSecret: true,
      },
    ],
    ambientProps: [
      // Flickering candles & brass lanterns
      {
        id: 'arcade-candle-left-lamp',
        kind: 'candle',
        label: 'Brass Lantern',
        ariaLabel: 'Flicker hanging left brass lantern',
        hitbox: { left: 34.5, top: 14.5, width: 4.5, height: 11.5, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'arcade-candle-sconce-left',
        kind: 'candle',
        label: 'Hearth Sconce',
        ariaLabel: 'Flicker sconce left of the fireplace',
        hitbox: { left: 47.6, top: 35.5, width: 3.0, height: 9.0, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'arcade-candle-mantel',
        kind: 'candle',
        label: 'Mantel Candle',
        ariaLabel: 'Flicker candle on the fireplace mantel',
        hitbox: { left: 51.8, top: 35.5, width: 2.8, height: 8.2, zIndex: 19, borderRadius: '40%' },
      },
      {
        id: 'arcade-candle-sconce-right',
        kind: 'candle',
        label: 'Hearth Sconce',
        ariaLabel: 'Flicker sconce right of the fireplace',
        hitbox: { left: 69.0, top: 35.0, width: 3.0, height: 9.0, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'arcade-candle-right-lamp',
        kind: 'candle',
        label: 'Brass Lantern',
        ariaLabel: 'Flicker hanging right brass lantern',
        hitbox: { left: 73.5, top: 13.0, width: 4.8, height: 12.0, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'arcade-candle-desk-wall',
        kind: 'candle',
        label: 'Desk Wall Candle',
        ariaLabel: 'Flicker candle on wall above the desk',
        hitbox: { left: 86.2, top: 40.2, width: 3.0, height: 9.5, zIndex: 19, borderRadius: '40%' },
      },
      {
        id: 'arcade-candle-desk',
        kind: 'candle',
        label: 'Taper Candle',
        ariaLabel: 'Flicker desk taper candle',
        hitbox: { left: 85.4, top: 55.0, width: 2.6, height: 7.5, zIndex: 23, borderRadius: '40%' },
      },
      // Isolated flame-flare trigger strictly inside the burning logs (keeps circle-trace ring around hearth rim completely clear)
      {
        id: 'arcade-fireplace-logs',
        kind: 'fireplace',
        label: 'Hearth Flames',
        ariaLabel: 'Stoke the Arcane Arcade fireplace flames',
        hitbox: { left: 56.2, top: 59.0, width: 7.0, height: 10.0, zIndex: 19, borderRadius: '40% 40% 18% 18%' },
        quips: ['*whoosh!*', 'Toasty!', '*crackle…*'],
      },
    ],
  },

  theater: {
    id: 'theater',
    navEmoji: '🎭',
    navLabel: 'Theater',
    wingKicker: 'Wing II · XR & Immersive Media',
    roomTitle: 'The Black Box Theater',
    midground: {
      filename: 'theater_mid.webp',
      layerType: 'midground',
      description: 'Main 16:9 moody black-box theater painting.',
    },
    foreground: {
      filename: 'theater_fg.png',
      layerType: 'foreground',
      description: 'Foreground proscenium curtains & truss cutout layer.',
    },
    hotspots: [
      {
        id: 'immersive-theater-pixera',
        room: 'theater',
        hotspotLabel: 'Main Stage Screen',
        placeholderTag: 'WING II · BLACK BOX THEATER',
        title: 'Forgetful Little Seedlings',
        subtitle: '',
        speedrunCategory: 'xr-theater',
        summary:
          "360-degree immersive theater experience at ASU's MIX Center guiding audiences from sharp friction and surround media into calm catharsis and communal dance.",
        expectedAssets: [],
        plannedElements: [],
        markdownAssetUrl: './assets/seedlings%20description.md',
        markdownFallback: FORGETFUL_LITTLE_SEEDLINGS_FALLBACK,
        galleryAfterDescription: true,
        galleryImages: [
          {
            src: './assets/Screenshot%202026-12-18%20192406.png',
            alt: '360-degree panorama of Forgetful Little Seedlings with live audience during the friction and tension phase',
            caption: '360° panorama — live audience during the friction/tension phase',
            wide: true,
          },
          {
            src: './assets/Screenshot%202026-12-18%20192431.png',
            alt: '360-degree panorama of the healing land in an empty theater showing the projected pastoral world',
            caption: '360° panorama — healing land. Empty theater',
            wide: true,
          },
          {
            src: './assets/seedpacket%20and%20pots.jpg',
            alt: 'Tactile seed packets, pens, and peat planter pots prepared for audience participation',
            caption: 'Tactile seed-packet and planter setup',
          },
          {
            src: './assets/team%20photo.jpg',
            alt: 'Production team standing inside the projection-mapped stage environment',
            caption: 'Production team behind the show',
          },
        ],
        externalLinks: [
          {
            label: 'Uncomfortable Scene',
            url: 'https://drive.google.com/file/d/1yujxb3YBDuWQCzPsqS9l51oYe-6e1WeE/view',
          },
          {
            label: 'Narration',
            url: 'https://drive.google.com/file/d/1XvyhFx8T-RJJyZ8UOle6vsqnP_lCKV0n/view',
          },
          {
            label: 'Contemplative Dance',
            url: 'https://drive.google.com/file/d/1zQ842EqumcY7rAhkhpd6YagUahEbfTY2/view',
          },
        ],
        position: { x: 59, y: 53 },
        hitbox: {
          left: 38,
          top: 36,
          width: 42.5,
          height: 34.5,
          zIndex: 12,
          borderRadius: '14% / 8%',
        },
        kind: 'project',
      },
      {
        id: 'stage-managers-prompt-book',
        room: 'theater',
        hotspotLabel: "Stage Manager's Podium",
        placeholderTag: 'WING II · BLACK BOX THEATER',
        title: 'The Made Maid',
        subtitle: '',
        speedrunCategory: 'xr-theater',
        summary:
          'Handwritten stage-managed prison production blending absurd comedy with ensemble vocal pieces.',
        expectedAssets: [],
        plannedElements: [],
        markdownAssetUrl: './assets/Made_Maid_desc.md',
        markdownFallback: THE_MADE_MAID_FALLBACK,
        galleryColumns: 3,
        galleryImages: [
          {
            src: './assets/Made%20Maid%20Cover.jpg',
            alt: 'Handwritten cover and prop sheet for The Made Maid',
            caption: 'Cover & prop sheet',
          },
          {
            src: './assets/Made%20Maid%20pg1.jpg',
            alt: 'Annotated first script page with blocking notes for The Made Maid',
            caption: 'Annotated script & blocking',
          },
          {
            src: './assets/Made%20Maid%20Music.jpg',
            alt: 'Handwritten vocal and arrangement packet for The Made Maid',
            caption: 'Vocal & arrangement packet',
          },
        ],
        vaultClue: {
          digit: String(SAFE_COMBINATION[1]),
          hint: 'Have you read that you should not laugh, it angers the mountain?',
        },
        position: { x: 27, y: 83.5 },
        hitbox: {
          left: 12,
          top: 72,
          width: 31,
          height: 23,
          zIndex: 20,
          borderRadius: '10% 10% 2% 2%',
        },
        kind: 'project',
      },
      {
        id: 'music-stand-high-hopes',
        room: 'theater',
        hotspotLabel: 'Music Stand',
        placeholderTag: 'WING II · BLACK BOX THEATER',
        title: 'High Hopes',
        subtitle: '',
        speedrunCategory: 'xr-theater',
        summary:
          'Handwritten ensemble vocal arrangement prepared for The Made Maid inside a prison theater production.',
        expectedAssets: [
          'public/assets/High_Hopes_desc.md',
          'public/assets/High_Hopes_pg1.jpg',
        ],
        plannedElements: [],
        markdownAssetUrl: './assets/High_Hopes_desc.md',
        markdownFallback: HIGH_HOPES_FALLBACK,
        galleryAfterDescription: true,
        galleryColumns: 2,
        galleryImages: [
          {
            src: './assets/High_Hopes_pg1.jpg',
            alt: 'Handwritten vocal arrangement sheet for High Hopes (Page 1)',
            caption: 'Handwritten arrangement (Page 1)',
            wide: true,
          },
        ],
        position: { x: 38.5, y: 64.5 },
        hitbox: {
          left: 34.8,
          top: 53.5,
          width: 7.4,
          height: 22.5,
          zIndex: 22,
          borderRadius: '14% 14% 6% 6%',
        },
        kind: 'project',
      },
      {
        id: 'board-game-ttrpg-design',
        room: 'theater',
        hotspotLabel: 'Board Game & TTRPG Design',
        placeholderTag: 'WING II · BLACK BOX THEATER',
        title: 'Dragons & Dice Rolls',
        subtitle: '',
        speedrunCategory: 'xr-theater',
        summary:
          'Cooperative storytelling board game inspired by D&D featuring quirky prompt cards and an applause-token reward loop.',
        expectedAssets: [],
        plannedElements: [],
        markdownAssetUrl: './assets/DDR_description.md',
        markdownFallback: DRAGONS_DICE_ROLLS_FALLBACK,
        galleryAfterDescription: true,
        galleryColumns: 3,
        galleryImages: [
          {
            src: './assets/In-Laws.png',
            alt: 'In-Laws event card: A controlling mother-in-law loudly questions your every decision',
          },
          {
            src: './assets/Cauldron%20Helm.png',
            alt: 'Cauldron Helm basic item card from Dragons & Dice Rolls',
          },
          {
            src: './assets/Self-Inflating%20Hero%20Vest.png',
            alt: 'Self-Inflating Hero Vest rare item card from Dragons & Dice Rolls',
          },
        ],
        externalLinks: [
          {
            label: 'Visit Webpage',
            url: 'https://questweight-studios.mailerpage.io/dungeon-dice-rolls',
          },
        ],
        position: { x: 66, y: 89.5 },
        hitbox: {
          left: 57,
          top: 80,
          width: 18,
          height: 19,
          zIndex: 22,
          borderRadius: '12% 12% 4% 4%',
        },
        kind: 'project',
      },
      {
        id: 'xr-spatial-prototypes',
        room: 'theater',
        hotspotLabel: 'XR & Spatial Prototypes',
        placeholderTag: 'WING II · BLACK BOX THEATER',
        title: 'XR & Spatial Prototypes',
        subtitle: '',
        speedrunCategory: 'xr-theater',
        summary:
          "VR development hasn't started yet, though I'm looking forward to building in that space.",
        expectedAssets: [],
        plannedElements: [],
        markdownFallback: XR_SPATIAL_PROTOTYPES_FALLBACK,
        position: { x: 82.75, y: 81 },
        hitbox: {
          left: 75.5,
          top: 71.5,
          width: 14.5,
          height: 19,
          zIndex: 18,
          borderRadius: '12% 12% 4% 4%',
        },
        kind: 'project',
      },
    ],
    doorways: [
      {
        target: 'foyer',
        label: 'Grand Foyer',
        doorLabel: 'Carved Oak Exit Door',
        wingNote: 'Identity & Secrets',
        emoji: '🏛️',
        position: { x: 13.5, y: 59 },
        hitbox: {
          left: 8,
          top: 35.5,
          width: 11.5,
          height: 48,
          zIndex: 14,
          borderRadius: '48% 48% 4% 4%',
        },
      },
      {
        target: 'arcade',
        label: 'Arcane Arcade',
        hoverLabel: 'Offstage Left: Arcane Arcade',
        doorLabel: 'Closed Velvet Stage Curtain (Far-Left)',
        wingNote: 'Wing I · Clockwork Parlor & Code',
        emoji: '🕹️',
        position: { x: 29.5, y: 50 },
        hitbox: {
          left: 24,
          top: 27.5,
          width: 11.5,
          height: 46.5,
          zIndex: 12,
          borderRadius: '46% 46% 4% 4%',
        },
      },
      {
        target: 'library',
        label: 'Grand Library',
        hoverLabel: 'Offstage Right: Grand Library',
        doorLabel: 'Closed Velvet Stage Curtain (Far-Right)',
        wingNote: 'Wing III · Writing & Tactile Craft',
        emoji: '📚',
        position: { x: 89, y: 51 },
        hitbox: {
          left: 83.5,
          top: 17,
          width: 11,
          height: 67,
          zIndex: 12,
          borderRadius: '46% 46% 4% 4%',
        },
      },
    ],
    ambientProps: [
      // Flickering candles, sconces & stage rig
      {
        id: 'theater-candle-far-left',
        kind: 'candle',
        label: 'Wall Sconce',
        ariaLabel: 'Flicker far-left theater sconce',
        hitbox: { left: 5.2, top: 39.5, width: 2.8, height: 9.5, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'theater-candle-left-door',
        kind: 'candle',
        label: 'Exit Lantern',
        ariaLabel: 'Flicker lantern above the oak exit door',
        hitbox: { left: 14.0, top: 26.5, width: 3.6, height: 9.0, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'theater-candle-sconce-left',
        kind: 'candle',
        label: 'Curtain Sconce',
        ariaLabel: 'Flicker sconce beside the left velvet curtain',
        hitbox: { left: 22.0, top: 44.0, width: 2.6, height: 9.5, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'theater-candle-sconce-stage-left',
        kind: 'candle',
        label: 'Stage Sconce',
        ariaLabel: 'Flicker stage-left candle sconce',
        hitbox: { left: 36.2, top: 39.0, width: 2.6, height: 8.5, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'theater-candle-sconce-stage-right',
        kind: 'candle',
        label: 'Stage Sconce',
        ariaLabel: 'Flicker stage-right candle sconce',
        hitbox: { left: 78.8, top: 39.5, width: 2.8, height: 8.5, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'theater-candle-far-right',
        kind: 'candle',
        label: 'Wall Sconce',
        ariaLabel: 'Flicker far-right theater sconce',
        hitbox: { left: 92.2, top: 38.5, width: 2.8, height: 10.0, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'theater-candle-rig',
        kind: 'candle',
        label: 'Stage Light Rig',
        ariaLabel: 'Flicker overhead brass lighting rig',
        hitbox: { left: 48.0, top: 10.0, width: 12.5, height: 14.5, zIndex: 13, borderRadius: '42%' },
      },
      // High clerestory windows
      {
        id: 'theater-window-top-left',
        kind: 'window',
        label: 'Dormer Window',
        ariaLabel: 'Tap top-left upper theater window',
        hitbox: { left: 28.5, top: 9.5, width: 5.0, height: 14.0, zIndex: 12, borderRadius: '44% 44% 8% 8%' },
        allowRareShatter: true,
        quips: ['*tap*', 'Draft from the eaves…', '*rattle*'],
      },
      {
        id: 'theater-window-left',
        kind: 'window',
        label: 'Clerestory Window',
        ariaLabel: 'Tap left upper theater window',
        hitbox: { left: 42.5, top: 13.0, width: 4.5, height: 10.0, zIndex: 12, borderRadius: '44% 44% 8% 8%' },
        allowRareShatter: true,
        quips: ['*tap*', 'Quiet backstage…', '*rattle*'],
      },
      {
        id: 'theater-window-right',
        kind: 'window',
        label: 'Clerestory Window',
        ariaLabel: 'Tap right upper theater window',
        hitbox: { left: 71.2, top: 9.5, width: 4.5, height: 10.0, zIndex: 12, borderRadius: '44% 44% 8% 8%' },
        allowRareShatter: true,
        quips: ['*tap*', 'Just the breeze.', '*rattle*'],
      },
    ],
  },

  library: {
    id: 'library',
    navEmoji: '📚',
    navLabel: 'Library',
    wingKicker: 'Wing III · Writing & Tactile Craft',
    roomTitle: 'The Grand Library of Fablewright',
    midground: {
      filename: 'library_mid.webp',
      layerType: 'midground',
      description: 'Main 16:9 Beauty-and-the-Beast candlelit library with moonlit Gothic window.',
    },
    foreground: {
      filename: 'library_fg.png',
      layerType: 'foreground',
      description: 'Foreground oak bookshelf & brass ladder cutout layer.',
    },
    hotspots: [
      {
        id: 'hand-bound-cookbook',
        room: 'library',
        hotspotLabel: 'Velvet Pedestal',
        placeholderTag: 'WING III · GRAND LIBRARY',
        title: 'Hand-Bound Prison Cookbook',
        subtitle: '',
        speedrunCategory: 'writing-craft',
        summary:
          "Self-published, hand-bound prison cookbook turning commissary staples into morale-boosting meals—illustrated by Chan ('24) with 25 copies hand-bound and sold.",
        markdownAssetUrl: './assets/cookbook_desc.md',
        markdownFallback: COOKBOOK_FALLBACK,
        galleryAfterDescription: true,
        galleryColumns: 3,
        galleryImages: [
          {
            src: './assets/cookbook_cover_photo.jpg',
            alt: "Cover illustration by Chan ('24) for What to Eat When You're Trapped in a Convenience Store During a Zombie Apocalypse by Jeremy Offutt",
            caption: "Cover illustration (Chan '24)",
          },
          {
            src: './assets/interior_cookbook_photo.jpg',
            alt: 'Open interior recipe spread showing Beef Stroganoff, Birthday Rice Bowls, and Bratwurst with hand-drawn diagrams',
            caption: 'Interior recipe spread',
          },
          {
            src: './assets/cookbook_back_photo.jpg',
            alt: 'Back cover featuring handwritten blurbs from Zombie Cid and Boyd Edwards',
            caption: 'Back cover blurbs (Zombie Cid & Boyd Edwards)',
          },
        ],
        expectedAssets: [
          'public/assets/cookbook_desc.md',
          'public/assets/cookbook_cover_photo.jpg',
          'public/assets/interior_cookbook_photo.jpg',
          'public/assets/cookbook_back_photo.jpg',
        ],
        plannedElements: [],
        position: { x: 22, y: 52 },
        hitbox: {
          left: 3,
          top: 66,
          width: 15.5,
          height: 33,
          zIndex: 20,
          borderRadius: '14% 14% 6% 6%',
        },
        kind: 'project',
      },
      {
        id: 'writers-digest-runner-up',
        room: 'library',
        hotspotLabel: 'Published Shelf',
        placeholderTag: 'WING III · GRAND LIBRARY',
        title: 'FOR SALE',
        subtitle: '',
        speedrunCategory: 'writing-craft',
        summary:
          "Flash fiction satire written for the Writer's Digest \"Your Story\" competition (runner-up), imagining a real estate agent trying to move Baba Yaga's cottage.",
        markdownAssetUrl: './assets/FOR_SALE_desc.md',
        markdownFallback: FOR_SALE_FALLBACK,
        storyAssetUrl: './assets/FOR_SALE_story.txt',
        storySection: {
          label: 'Typed Manuscript',
          title: 'FOR SALE',
          placeholderNote:
            'Click either handwritten page above to read the original draft full-screen with zoom & pan, or drop the typed text into public/assets/FOR_SALE_story.txt to display it here automatically.',
        },
        galleryColumns: 2,
        galleryAfterDescription: true,
        galleryImages: [
          {
            src: './assets/FOR%20SALE%20pg1.jpg',
            alt: 'FOR SALE handwritten draft page 1 with magazine cutout of the cottage',
            caption: 'Handwritten draft & cutout (Page 1)',
          },
          {
            src: './assets/FOR%20SALE%20pg2.jpg',
            alt: 'FOR SALE handwritten draft page 2 (back)',
            caption: 'Handwritten draft (Page 2)',
          },
        ],
        expectedAssets: [
          'public/assets/FOR_SALE_desc.md',
          'public/assets/FOR SALE pg1.jpg',
          'public/assets/FOR SALE pg2.jpg',
        ],
        externalLinks: [
          {
            label: "Read on Writer's Digest",
            url: 'https://www.writersdigest.com/wd-competitions/your-story-113',
          },
        ],
        plannedElements: [
          'Handwritten draft & magazine cutout gallery with zoom lightbox',
          'Description, role, and post-mortem loaded from FOR_SALE_desc.md',
          'Full typed story reader section inside the scrollable folio',
        ],
        position: { x: 43, y: 36 },
        hitbox: {
          left: 21,
          top: 39,
          width: 15.5,
          height: 42.5,
          zIndex: 12,
          borderRadius: '18% 18% 4% 4%',
        },
        kind: 'project',
      },
      {
        id: 'unpublished-fiction',
        room: 'library',
        hotspotLabel: 'Fiction',
        placeholderTag: 'WING III · GRAND LIBRARY',
        title: 'The Boy Who Made The Mountain Laugh',
        subtitle: '',
        speedrunCategory: 'writing-craft',
        summary:
          'Spoiler-free folio for The Boy Who Made The Mountain Laugh, an original fiction manuscript linked to /assets/TBWMTML.md.',
        markdownAssetUrl: './assets/TBWMTML.md',
        markdownFallback: KIVU_FICTION_FALLBACK,
        galleryAfterDescription: true,
        vaultClue: {
          digit: String(SAFE_COMBINATION[2]),
        },
        expectedAssets: ['public/assets/TBWMTML.md'],
        plannedElements: [],
        position: { x: 64, y: 54 },
        hitbox: {
          left: 35,
          top: 75.5,
          width: 28,
          height: 24.5,
          zIndex: 20,
          borderRadius: '8% 8% 2% 2%',
        },
        kind: 'project',
      },
      {
        id: 'wondergrok-archive',
        room: 'library',
        hotspotLabel: 'Graphic Novel',
        placeholderTag: 'WING III · GRAND LIBRARY',
        title: 'The Bones of Zarahemla',
        subtitle: '',
        speedrunCategory: 'writing-craft',
        summary:
          'Spoiler-free folio for The Bones of Zarahemla, an original graphic novel linked to /assets/amaleki_desc.md.',
        markdownAssetUrl: './assets/amaleki_desc.md',
        markdownFallback: AMALEKI_GRAPHIC_NOVEL_FALLBACK,
        galleryAfterDescription: true,
        expectedAssets: ['public/assets/amaleki_desc.md'],
        plannedElements: [],
        position: { x: 82, y: 40 },
        hitbox: {
          left: 62.5,
          top: 59,
          width: 23,
          height: 28,
          zIndex: 15,
          borderRadius: '24% 24% 12% 12%',
        },
        kind: 'project',
      },
      {
        id: 'library-pillar-clue-scrap',
        room: 'library',
        hotspotLabel: 'Pile of Books',
        placeholderTag: 'Torn Scrap of Paper',
        title: 'Torn Scrap of Paper',
        subtitle: 'Tucked beneath the pile of books by the pillar',
        speedrunCategory: null,
        summary: 'A folded, ink-stained scrap of ciphered verse slipped beneath the books beside the pillar.',
        expectedAssets: ['public/assets/clue coded text'],
        plannedElements: ['Coded scavenger clue text on torn parchment'],
        position: { x: 46.6, y: 68.6 },
        hitbox: {
          left: 45.1,
          top: 66.2,
          width: 3.0,
          height: 4.8,
          zIndex: 16,
          borderRadius: '18%',
        },
        scrapText: LIBRARY_CLUE_CODED_TEXT,
        scrapTextAssetUrl: './assets/clue%20coded%20text',
        kind: 'clue-scrap',
      },
    ],
    doorways: [
      {
        target: 'theater',
        label: 'Black Box Theater',
        doorLabel: 'Stone Archway',
        wingNote: 'Wing II · XR & Immersive Media',
        emoji: '🎭',
        position: { x: 13, y: 55 },
        hitbox: {
          left: 6.5,
          top: 39,
          width: 14.5,
          height: 38,
          zIndex: 10,
          borderRadius: '48% 48% 4% 4%',
        },
      },
      {
        target: 'foyer',
        label: 'Grand Foyer',
        doorLabel: 'Carved Oak Door',
        wingNote: 'Identity & Secrets',
        emoji: '🏛️',
        position: { x: 93, y: 71 },
        hitbox: {
          left: 86,
          top: 42.5,
          width: 14,
          height: 57.5,
          zIndex: 20,
          borderRadius: '46% 18% 0% 0%',
        },
      },
      {
        target: 'arcade',
        label: 'The Arcane Arcade',
        doorLabel: 'Balcony Secret Passage',
        wingNote: 'Wing I · Clockwork Parlor & Code',
        emoji: '🕹️',
        position: { x: 38.5, y: 28.5 },
        hitbox: {
          left: 34.5,
          top: 19,
          width: 8,
          height: 19,
          zIndex: 18,
          borderRadius: '18%',
        },
        requiredClicks: 3,
        activationMode: 'multi-click',
        confirmPrompt: 'You Found a Secret Passage! Enter?',
        ariaLabel: 'Upper-left balcony corner',
        glowStyle: 'gold',
        hideTooltip: true,
        isSecret: true,
      },
    ],
    ambientProps: [
      // Flickering candles & hanging lanterns across the Grand Library
      {
        id: 'library-candle-left',
        kind: 'candle',
        label: 'Wall Candle',
        ariaLabel: 'Flicker candle sconce above the cookbook pedestal',
        hitbox: { left: 5.5, top: 50.0, width: 3.4, height: 10.5, zIndex: 18, borderRadius: '40%' },
      },
      {
        id: 'library-candle-upper-left',
        kind: 'candle',
        label: 'Balcony Lantern',
        ariaLabel: 'Flicker upper-left balcony lantern',
        hitbox: { left: 23.0, top: 11.5, width: 3.4, height: 9.5, zIndex: 19, borderRadius: '40%' },
      },
      {
        id: 'library-candle-alcove',
        kind: 'candle',
        label: 'Shelf Lantern',
        ariaLabel: 'Flicker lantern beside the rolling ladder',
        hitbox: { left: 32.2, top: 43.0, width: 3.2, height: 10.5, zIndex: 18, borderRadius: '40%' },
      },
      {
        id: 'library-candle-ceiling-left',
        kind: 'candle',
        label: 'Hanging Lantern',
        ariaLabel: 'Flicker ceiling lantern left of the window',
        hitbox: { left: 42.0, top: 24.5, width: 3.6, height: 10.5, zIndex: 16, borderRadius: '40%' },
      },
      {
        id: 'library-candle-ceiling-right',
        kind: 'candle',
        label: 'Hanging Lantern',
        ariaLabel: 'Flicker ceiling lantern right of the window',
        hitbox: { left: 72.5, top: 20.5, width: 4.0, height: 11.5, zIndex: 16, borderRadius: '40%' },
      },
      {
        id: 'library-candle-upper-right',
        kind: 'candle',
        label: 'Balcony Lantern',
        ariaLabel: 'Flicker upper-right shelf lantern',
        hitbox: { left: 81.8, top: 25.5, width: 3.2, height: 8.0, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'library-candle-lower-right',
        kind: 'candle',
        label: 'Shelf Lantern',
        ariaLabel: 'Flicker lower-right wall lantern',
        hitbox: { left: 81.5, top: 44.5, width: 3.4, height: 9.0, zIndex: 17, borderRadius: '40%' },
      },
      {
        id: 'library-candle-desk',
        kind: 'candle',
        label: 'Desk Candle',
        ariaLabel: 'Flicker taper candle on the manuscripts desk',
        hitbox: { left: 53.5, top: 78.2, width: 3.2, height: 8.8, zIndex: 22, borderRadius: '40%' },
      },
      // Towering moonlit Gothic window
      {
        id: 'library-window-gothic',
        kind: 'window',
        label: 'Moonlit Window',
        ariaLabel: 'Tap the tall Gothic library window',
        hitbox: { left: 55.2, top: 14.0, width: 14.5, height: 44.0, zIndex: 13, borderRadius: '46% 46% 4% 4%' },
        allowRareShatter: true,
        quips: ['*tap, tap*', 'Moonlight holds steady.', '*latch rattle*'],
      },
    ],
  },
};

export const ROOM_ORDER: RoomRouteId[] = ['foyer', 'arcade', 'theater', 'library'];

export interface SpeedrunColumn {
  id: 'games-cs' | 'xr-theater' | 'writing-craft';
  title: string;
  wingLabel: string;
  projects: ProjectPlaceholderSlot[];
}

export const SPEEDRUN_COLUMNS: SpeedrunColumn[] = [
  {
    id: 'games-cs',
    title: 'Games & CS',
    wingLabel: 'Wing I · The Arcane Arcade',
    projects: ROOM_CONFIGS.arcade.hotspots.filter((h) => h.kind === 'project'),
  },
  {
    id: 'xr-theater',
    title: 'XR & Theater',
    wingLabel: 'Wing II · The Black Box Theater',
    projects: ROOM_CONFIGS.theater.hotspots.filter((h) => h.kind === 'project'),
  },
  {
    id: 'writing-craft',
    title: 'Writing & Craft',
    wingLabel: 'Wing III · The Grand Library',
    projects: ROOM_CONFIGS.library.hotspots.filter((h) => h.kind === 'project'),
  },
];

export function findProjectById(projectId: string): ProjectPlaceholderSlot | null {
  const normalizedId =
    projectId === 'github-contact'
      ? 'bio-resume-folio'
      : projectId === 'tabletop-xr-prototypes'
        ? 'xr-spatial-prototypes'
        : projectId;
  for (const roomId of ROOM_ORDER) {
    const match = ROOM_CONFIGS[roomId].hotspots.find((h) => h.id === normalizedId);
    if (match) return match;
  }
  return null;
}
