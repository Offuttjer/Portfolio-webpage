import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatHashRoute,
  isRoomRoute,
  parseHashRoute,
  resolveSpeedrunToggleTarget,
} from './router';
import { ASSET_MANIFEST } from '../config/assetManifest';
import { ROOM_CONFIGS, SPEEDRUN_COLUMNS, findProjectById } from '../data/manorData';

test('parseHashRoute maps root, empty, and unknown hashes to foyer', () => {
  assert.deepEqual(parseHashRoute(''), { route: 'foyer', projectId: null });
  assert.deepEqual(parseHashRoute('#/'), { route: 'foyer', projectId: null });
  assert.deepEqual(parseHashRoute('#/foyer'), { route: 'foyer', projectId: null });
  assert.deepEqual(parseHashRoute('#/unknown-wing'), { route: 'foyer', projectId: null });
});

test('parseHashRoute resolves all 5 routes and optional deep-linked project IDs', () => {
  assert.deepEqual(parseHashRoute('#/arcade'), { route: 'arcade', projectId: null });
  assert.deepEqual(parseHashRoute('#/theater/'), { route: 'theater', projectId: null });
  assert.deepEqual(parseHashRoute('#/library'), { route: 'library', projectId: null });
  assert.deepEqual(parseHashRoute('#/speedrun'), { route: 'speedrun', projectId: null });
  assert.deepEqual(parseHashRoute('#/arcade?project=pong-cabinet'), {
    route: 'arcade',
    projectId: 'pong-cabinet',
  });
});

test('formatHashRoute builds clean static-host-safe hash URLs', () => {
  assert.equal(formatHashRoute('foyer'), '#/foyer');
  assert.equal(formatHashRoute('speedrun'), '#/speedrun');
  assert.equal(
    formatHashRoute('arcade', 'pong-cabinet'),
    '#/arcade?project=pong-cabinet'
  );
});

test('resolveSpeedrunToggleTarget toggles into speedrun and returns to last visited room', () => {
  assert.equal(isRoomRoute('arcade'), true);
  assert.equal(isRoomRoute('speedrun'), false);
  assert.equal(resolveSpeedrunToggleTarget('theater', 'theater'), 'speedrun');
  assert.equal(resolveSpeedrunToggleTarget('speedrun', 'theater'), 'theater');
  assert.equal(resolveSpeedrunToggleTarget('speedrun', 'library'), 'library');
});

test('ASSET_MANIFEST matches the asset contract with all four room midgrounds wired', () => {
  assert.deepEqual(ASSET_MANIFEST.rooms.foyer, {
    midground: './assets/Foyer.jpg.jpeg',
    foreground: null,
  });
  assert.deepEqual(ASSET_MANIFEST.rooms.arcade, {
    midground: './assets/Arcade%20with%20map.jpg.jpeg',
    foreground: null,
  });
  assert.deepEqual(ASSET_MANIFEST.rooms.theater, {
    midground: './assets/theater.jpeg',
    foreground: null,
  });
  assert.deepEqual(ASSET_MANIFEST.rooms.library, {
    midground: './assets/library_mid.jpeg',
    foreground: null,
  });
  assert.equal(findProjectById('github-contact')?.id, 'bio-resume-folio');
  assert.equal(findProjectById('tabletop-xr-prototypes')?.id, 'xr-spatial-prototypes');
  assert.equal(ASSET_MANIFEST.media.realPortrait, './assets/portfolio.jpg');
  assert.equal(ASSET_MANIFEST.media.cookbookPhoto, null);
  assert.equal(ASSET_MANIFEST.media.resumePdf, './assets/Jeremy%20Offutt%20resume.pdf');
  assert.equal(ASSET_MANIFEST.media.theaterVideoEmbedUrl, null);
  assert.equal(ASSET_MANIFEST.builds.pongEmbedUrl, null);
});

test('Manor room configs and Speedrun columns include Pong embed slot and all 12 discipline projects', () => {
  const pong = findProjectById('pong-cabinet');
  assert.ok(pong);
  assert.equal(pong.embedSlotId, 'pong-embed-slot');
  assert.equal(ROOM_CONFIGS.foyer.doorways?.length, 3);
  assert.equal(ROOM_CONFIGS.theater.doorways?.length, 3);
  assert.equal(SPEEDRUN_COLUMNS.length, 3);
  const totalSpeedrunProjects = SPEEDRUN_COLUMNS.reduce(
    (sum, col) => sum + col.projects.length,
    0
  );
  assert.equal(totalSpeedrunProjects, 13);
});
