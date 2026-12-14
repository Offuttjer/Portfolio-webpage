import type { RoomRouteId } from '../utils/router';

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
  kind: 'project' | 'safe-stub';
}

export interface DoorwayLink {
  target: RoomRouteId;
  label: string;
  doorLabel?: string;
  wingNote: string;
  emoji: string;
  position: {
    x: number;
    y: number;
  };
  hitbox?: DiegeticHitbox;
  requiredClicks?: number;
  hideTooltip?: boolean;
  isSecret?: boolean;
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
        placeholderTag: '[PROJECT PLACEHOLDER: Bio & Resume Folio]',
        title: 'Bio & Resume Folio',
        subtitle: 'Ornate Portrait · Identity & Credentials',
        speedrunCategory: null,
        summary:
          'Placeholder folio for Jeremy Offutt’s studio bio, real portrait photography, and downloadable Resume PDF.',
        expectedAssets: ['jeremy_real_photo.webp', 'Jeremy_Offutt_Resume.pdf'],
        plannedElements: [
          'Real portrait frame (reads from ASSET_MANIFEST.media.realPortrait)',
          'Editorial studio bio spanning CS, Game Design, XR, and Writing',
          'Downloadable Resume PDF button (reads from ASSET_MANIFEST.media.resumePdf)',
        ],
        position: { x: 24, y: 38 },
        kind: 'project',
      },
      {
        id: 'github-contact',
        room: 'foyer',
        hotspotLabel: 'Guestbook Pedestal',
        placeholderTag: '[PROJECT PLACEHOLDER: GitHub & Contact]',
        title: 'GitHub & Contact',
        subtitle: 'Guestbook Pedestal · Studio Inquiries',
        speedrunCategory: null,
        summary:
          'Placeholder folio for GitHub repositories, LinkedIn profile, and direct studio contact links.',
        expectedAssets: ['External profile links & studio contact card'],
        plannedElements: [
          'GitHub profile & pinned repositories link slot',
          'LinkedIn profile link slot',
          'Direct email contact action slot',
        ],
        position: { x: 52, y: 58 },
        kind: 'project',
      },
      {
        id: 'hidden-safe-stub',
        room: 'foyer',
        hotspotLabel: 'Crooked Tapestry',
        placeholderTag: '[PROJECT PLACEHOLDER: Hidden Safe — Stub Only]',
        title: 'Hidden Safe — Stub Only',
        subtitle: 'Crooked Tapestry · Future 3-Clue Easter Egg',
        speedrunCategory: null,
        summary:
          'Stubbed modal shell reserved for the future 3-clue Hidden Safe puzzle. Safe logic is intentionally unbuilt in Phase 1.',
        expectedAssets: ['Future 3-clue dial & journal state (dedicated sprint)'],
        plannedElements: [
          'Clue discovery tracker stub (currently 0/3)',
          'Reserved vault interface container — no puzzle logic implemented yet',
        ],
        position: { x: 78, y: 38 },
        kind: 'safe-stub',
      },
    ],
    doorways: [
      {
        target: 'arcade',
        label: 'The Arcane Arcade',
        wingNote: 'Wing II · Clockwork Parlor & Code',
        emoji: '🕹️',
        position: { x: 22, y: 74 },
      },
      {
        target: 'theater',
        label: 'The Black Box Theater',
        wingNote: 'Wing III · XR & Immersive Media',
        emoji: '🎭',
        position: { x: 52, y: 79 },
      },
      {
        target: 'library',
        label: 'The Grand Library',
        wingNote: 'Wing IV · Writing & Tactile Craft',
        emoji: '📚',
        position: { x: 80, y: 74 },
      },
    ],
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
        kind: 'project',
      },
      {
        id: 'random-land-generator',
        room: 'arcade',
        hotspotLabel: 'Cartography Monitor',
        placeholderTag: '[PROJECT PLACEHOLDER: Random Land Generator]',
        title: 'Random Land Generator',
        subtitle: 'Cartography Monitor · Procedural Generation',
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
        kind: 'project',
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
        position: { x: 50, y: 36 },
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
        position: { x: 24, y: 58 },
        kind: 'project',
      },
      {
        id: 'tabletop-xr-prototypes',
        room: 'theater',
        hotspotLabel: 'Design Workbench',
        placeholderTag: '[PROJECT PLACEHOLDER: Tabletop & XR Prototypes]',
        title: 'Tabletop & XR Prototypes',
        subtitle: 'Design Workbench · Systems & Spatial UX',
        speedrunCategory: 'xr-theater',
        summary:
          'Folio placeholder for tabletop board game prototypes, playtest artifacts, and XR spatial interaction design documentation.',
        expectedAssets: ['Board game prototype documentation', 'XR spatial UX design docs'],
        plannedElements: [
          'Tabletop ruleset & component prototype showcase slot',
          'XR spatial UX wireframes & comfort heuristics slot',
          'Playtesting iteration notes placeholder',
        ],
        position: { x: 77, y: 58 },
        kind: 'project',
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
    projects: ROOM_CONFIGS.arcade.hotspots,
  },
  {
    id: 'xr-theater',
    title: 'XR & Theater',
    wingLabel: 'Wing III · The Black Box Theater',
    projects: ROOM_CONFIGS.theater.hotspots,
  },
  {
    id: 'writing-craft',
    title: 'Writing & Craft',
    wingLabel: 'Wing IV · The Grand Library',
    projects: ROOM_CONFIGS.library.hotspots,
  },
];

export function findProjectById(projectId: string): ProjectPlaceholderSlot | null {
  for (const roomId of ROOM_ORDER) {
    const match = ROOM_CONFIGS[roomId].hotspots.find((h) => h.id === projectId);
    if (match) return match;
  }
  return null;
}
