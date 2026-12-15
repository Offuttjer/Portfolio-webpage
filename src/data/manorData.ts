import type { RoomRouteId } from '../utils/router';
import { LIBRARY_CLUE_CODED_TEXT } from '../utils/safeLock';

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
  kind: 'project' | 'safe-stub' | 'plaque' | 'clue-scrap';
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
}

export const ROOM_CONFIGS: Record<RoomRouteId, RoomConfig> = {
  foyer: {
    id: 'foyer',
    navEmoji: '🏛️',
    navLabel: 'Foyer',
    wingKicker: 'Wing I · Identity & Secrets',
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
        placeholderTag: '[PROJECT PLACEHOLDER: Bio, Resume, GitHub & Contact Folio]',
        title: 'Bio, Resume & Contact Folio',
        subtitle: 'Ornate Portrait · Identity, Credentials & Studio Links',
        speedrunCategory: null,
        summary:
          'Combined studio folio for Jeremy Offutt’s biography, real portrait photography, downloadable Resume PDF, GitHub repositories, LinkedIn profile, and direct studio contact links.',
        expectedAssets: [
          'jeremy_real_photo.webp',
          'Jeremy_Offutt_Resume.pdf',
          'GitHub, LinkedIn & direct studio email links',
        ],
        plannedElements: [
          'Real portrait frame (reads from ASSET_MANIFEST.media.realPortrait)',
          'Editorial studio bio spanning CS, Game Design, XR, and Writing',
          'Downloadable Resume PDF button (reads from ASSET_MANIFEST.media.resumePdf)',
          'GitHub profile & pinned repositories link slot',
          'LinkedIn profile link slot',
          'Direct email contact action slot',
        ],
        position: { x: 50, y: 57 },
        hitbox: {
          left: 46,
          top: 49,
          width: 8.5,
          height: 20,
          zIndex: 18,
          borderRadius: '6%',
        },
        kind: 'project',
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
          'Turn each of the three brass combination dials (0–9) to unlock the iron vault and reveal the WonderGrok Manor Easter Egg folio.',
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
        wingNote: 'Wing IV · Writing & Tactile Craft',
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
        wingNote: 'Wing III · XR & Immersive Media',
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
        wingNote: 'Wing II · Clockwork Parlor & Code',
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
  },

  arcade: {
    id: 'arcade',
    navEmoji: '🕹️',
    navLabel: 'Arcade',
    wingKicker: 'Wing II · Clockwork Parlor & Code',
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
        placeholderTag: '[PROJECT PLACEHOLDER: #pong-embed-slot + Post-Mortem]',
        title: 'Pong Cabinet',
        subtitle: 'Clockwork Cabinet · Isolated Embed & Post-Mortem',
        speedrunCategory: 'games-cs',
        summary:
          'Isolated embed container reserved for Jeremy’s own Pong build, paired with a Post-Mortem and GitHub repository slot.',
        embedSlotId: 'pong-embed-slot',
        expectedAssets: ['ASSET_MANIFEST.builds.pongEmbedUrl', 'Post-Mortem notes', 'GitHub link'],
        plannedElements: [
          'Isolated #pong-embed-slot container (Pong intentionally not coded in Phase 1)',
          'Engineering post-mortem folio section',
          'GitHub source link placeholder',
        ],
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
        placeholderTag: '[PROJECT PLACEHOLDER: Random Land Generator]',
        title: 'Random Land Generator',
        subtitle: "Cartographer's Light-Table · Procedural Generation",
        speedrunCategory: 'games-cs',
        summary:
          'Interactive procedural terrain demo embed slot accompanied by an algorithm breakdown and GitHub repository link.',
        expectedAssets: ['Interactive demo embed slot', 'Procedural algorithm breakdown', 'GitHub link'],
        plannedElements: [
          'Interactive procedural map embed container placeholder',
          'Algorithm & noise/biome pipeline breakdown slot',
          'GitHub repository link placeholder',
        ],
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
        placeholderTag: '[PROJECT PLACEHOLDER: Enigma Machine Simulator]',
        title: 'Enigma Machine Simulator',
        subtitle: 'Cipher Desk · State-Machine Simulation',
        speedrunCategory: 'games-cs',
        summary:
          'Interactive cipher terminal slot paired with a rotor state-machine breakdown and GitHub repository link.',
        expectedAssets: ['Interactive cipher terminal slot', 'State-machine breakdown', 'GitHub link'],
        plannedElements: [
          'Interactive Enigma terminal embed container placeholder',
          'Rotor stepping & plugboard state-machine breakdown slot',
          'GitHub repository link placeholder',
        ],
        position: { x: 82, y: 54 },
        hitbox: {
          left: 79.5,
          top: 59.5,
          width: 22.5,
          height: 46.5,
          zIndex: 22,
          borderRadius: '14% 6% 0% 0%',
        },
        kind: 'project',
      },
    ],
    doorways: [
      {
        target: 'foyer',
        label: 'Grand Foyer',
        doorLabel: 'Carved Oak Door',
        wingNote: 'Wing I · Identity & Secrets',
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
        wingNote: 'Wing III · XR & Immersive Media',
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
        wingNote: 'Wing IV · Writing & Tactile Craft',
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
  },

  theater: {
    id: 'theater',
    navEmoji: '🎭',
    navLabel: 'Theater',
    wingKicker: 'Wing III · XR & Immersive Media',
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
        placeholderTag: '[PROJECT PLACEHOLDER: Immersive Theater Recording & Pixera Pipeline]',
        title: 'Immersive Theater Recording & Pixera Pipeline',
        subtitle: 'Main Stage Screen · Spatial Media & Cue Systems',
        speedrunCategory: 'xr-theater',
        summary:
          'Video embed container (YouTube/Vimeo) and spatial cue / Pixera media server pipeline diagram placeholder.',
        expectedAssets: ['ASSET_MANIFEST.media.theaterVideoEmbedUrl', 'Pixera spatial cue diagram'],
        plannedElements: [
          'Video embed slot (reads from ASSET_MANIFEST.media.theaterVideoEmbedUrl)',
          'Spatial cue routing & Pixera pipeline architecture diagram placeholder',
          'Production role & technical breakdown notes slot',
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
        placeholderTag: "[PROJECT PLACEHOLDER: Stage Manager's Prompt Book]",
        title: "Stage Manager's Prompt Book",
        subtitle: "Stage Manager's Podium · Script & Production Notes",
        speedrunCategory: 'xr-theater',
        summary:
          'Folio placeholder for the annotated script, blocking cues, and production notes from the play Jeremy acted in and stage-managed (in prison).',
        expectedAssets: ['Annotated script excerpts', 'Blocking & lighting cue notes'],
        plannedElements: [
          'Script & cue-calling folio reader placeholder',
          'Dual acting + stage management production notes slot',
          'Context essay on collaborative theatrical craft under constraint',
        ],
        position: { x: 27, y: 84 },
        hitbox: {
          left: 12,
          top: 69,
          width: 31,
          height: 31,
          zIndex: 20,
          borderRadius: '10% 10% 2% 2%',
        },
        kind: 'project',
      },
      {
        id: 'board-game-ttrpg-design',
        room: 'theater',
        hotspotLabel: 'Board Game & TTRPG Design',
        placeholderTag: '[PROJECT PLACEHOLDER: Board Game & TTRPG Design — Dragons and Dice Rolls]',
        title: 'Board Game & TTRPG Design — Dragons and Dice Rolls',
        subtitle: 'Design Workbench · Tabletop Systems, Polyhedral Dice & Rulebooks',
        speedrunCategory: 'xr-theater',
        summary:
          'Folio placeholder for Dragons and Dice Rolls and original tabletop game design work, including rulebook drafts, probability tables, and playtesting notes.',
        expectedAssets: ['Dragons and Dice Rolls rulebook drafts', 'Component & dice-system prototypes'],
        plannedElements: [
          'Dragons and Dice Rolls rulebook & mechanics overview slot',
          'Tabletop playtest log & balance iteration notes placeholder',
          'Printable cards, encounter sheets & component gallery slot',
        ],
        position: { x: 71, y: 91 },
        hitbox: {
          left: 62.5,
          top: 84.5,
          width: 17.5,
          height: 14.5,
          zIndex: 22,
          borderRadius: '12% 12% 4% 4%',
        },
        kind: 'project',
      },
      {
        id: 'xr-spatial-prototypes',
        room: 'theater',
        hotspotLabel: 'XR & Spatial Prototypes',
        placeholderTag: '[PROJECT PLACEHOLDER: XR & Spatial Prototypes]',
        title: 'XR & Spatial Prototypes',
        subtitle: 'Design Workbench · Stage Maquette & Spatial UX',
        speedrunCategory: 'xr-theater',
        summary:
          'Folio placeholder for XR spatial interaction prototypes, miniature stage maquette staging studies, and headset comfort/UX documentation.',
        expectedAssets: ['XR spatial UX design docs', 'Stage maquette & prototype demos'],
        plannedElements: [
          'XR spatial UX wireframes & interaction comfort heuristics slot',
          'Miniature stage maquette to digital scene-blocking breakdown placeholder',
          'Spatial prototype video clips & technical notes slot',
        ],
        position: { x: 75, y: 80 },
        hitbox: {
          left: 60,
          top: 71.5,
          width: 30,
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
        wingNote: 'Wing I · Identity & Secrets',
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
        wingNote: 'Wing II · Clockwork Parlor & Code',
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
        wingNote: 'Wing IV · Writing & Tactile Craft',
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
  },

  library: {
    id: 'library',
    navEmoji: '📚',
    navLabel: 'Library',
    wingKicker: 'Wing IV · Writing & Tactile Craft',
    roomTitle: 'The Grand Library of WonderGrok',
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
        placeholderTag: '[PROJECT PLACEHOLDER: Hand-Bound Prison Cookbook]',
        title: 'Hand-Bound Prison Cookbook',
        subtitle: 'Velvet Pedestal · Physical Bookbinding & Craft',
        speedrunCategory: 'writing-craft',
        summary:
          'Folio placeholder for physical bookbinding photography and the story of hand-binding and selling 25 copies.',
        expectedAssets: ['cookbook_photo.webp (ASSET_MANIFEST.media.cookbookPhoto)', 'Craft narrative'],
        plannedElements: [
          'Physical binding photo gallery frame (cookbook_photo.webp)',
          'Craft story: hand-binding and selling 25 physical editions',
          'Materials, layout, and tactile design breakdown slot',
        ],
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
        placeholderTag: "[PROJECT PLACEHOLDER: Writer's Digest Competition Runner-Up]",
        title: "Writer's Digest Competition Runner-Up",
        subtitle: 'Published Shelf · Fiction Recognition',
        speedrunCategory: 'writing-craft',
        summary:
          "Folio placeholder for the competition story excerpt and external link to Writer's Digest.",
        expectedAssets: ['Story excerpt', "External Writer's Digest link"],
        plannedElements: [
          'Formatted editorial excerpt reader slot',
          'Competition details & editorial context note',
          "External link slot to Writer's Digest",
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
        hotspotLabel: 'Manuscripts Desk',
        placeholderTag: '[PROJECT PLACEHOLDER: Unpublished Fiction — Satire & Allegory]',
        title: 'Unpublished Fiction — Satire & Allegory',
        subtitle: 'Manuscripts Desk · Original Works',
        speedrunCategory: 'writing-craft',
        summary:
          'Placeholder manuscript cards for the left-handedness-in-the-church satire and the political division allegory.',
        expectedAssets: ['Left-handedness-in-the-church satire draft card', 'Political division allegory draft card'],
        plannedElements: [
          'Manuscript card placeholder: Left-Handedness in the Church (Satire)',
          'Manuscript card placeholder: Political Division (Allegory)',
          'Synopsis & thematic craft notes slot',
        ],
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
        hotspotLabel: 'WonderGrok Reading Table',
        placeholderTag: '[PROJECT PLACEHOLDER: WonderGrok Nonfiction & AI Archive]',
        title: 'WonderGrok Nonfiction & AI Archive',
        subtitle: 'WonderGrok Reading Table · Systems Essays',
        speedrunCategory: 'writing-craft',
        summary:
          'Folio placeholder for systems-thinking nonfiction essays and AI prototyping reflections.',
        expectedAssets: ['Systems-thinking essays index', 'AI prototyping reflections'],
        plannedElements: [
          'Nonfiction systems-thinking essay directory placeholder',
          'AI prototyping & creative tooling reflections slot',
          'Reading list & archive notes placeholder',
        ],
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
        wingNote: 'Wing III · XR & Immersive Media',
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
        wingNote: 'Wing I · Identity & Secrets',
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
        wingNote: 'Wing II · Clockwork Parlor & Code',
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
    wingLabel: 'Wing II · The Arcane Arcade',
    projects: ROOM_CONFIGS.arcade.hotspots.filter((h) => h.kind === 'project'),
  },
  {
    id: 'xr-theater',
    title: 'XR & Theater',
    wingLabel: 'Wing III · The Black Box Theater',
    projects: ROOM_CONFIGS.theater.hotspots.filter((h) => h.kind === 'project'),
  },
  {
    id: 'writing-craft',
    title: 'Writing & Craft',
    wingLabel: 'Wing IV · The Grand Library',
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
