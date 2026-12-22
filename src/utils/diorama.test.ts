import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceCircleTrace,
  advanceClickSequence,
  advanceSecretClickSequence,
  CIRCLE_TRACE_TARGET_DEG,
  clampTooltipPosition,
  computeTargetParallax,
  createInitialCircleTraceState,
  CROSSFADE_HALF_MS,
  CROSSFADE_TOTAL_MS,
  DEFAULT_PARALLAX_CONFIG,
  generateFoyerDustMotes,
  generateMoonlightDustMotes,
  generateTheaterDustMotes,
  generateWarmDustMotes,
  getSecretPassageKey,
  isPointInRect,
  markSecretPassagePromptSeen,
  shouldShowSecretPassagePrompt,
  stepDampedParallax,
} from './diorama';
import { ASSET_MANIFEST } from '../config/assetManifest';
import { ROOM_CONFIGS } from '../data/manorData';

test('computeTargetParallax clamps extremes strictly inside scale margin so edges never expose', () => {
  const maxSafeMargin = ((DEFAULT_PARALLAX_CONFIG.scale - 1) / 2) * 100;
  const extreme = computeTargetParallax(5, -5);
  assert.ok(Math.abs(extreme.x) < maxSafeMargin);
  assert.ok(Math.abs(extreme.y) < maxSafeMargin);
  assert.equal(extreme.x, -DEFAULT_PARALLAX_CONFIG.maxShiftXPercent);
  assert.equal(extreme.y, DEFAULT_PARALLAX_CONFIG.maxShiftYPercent);

  const center = computeTargetParallax(0, 0);
  assert.equal(center.x, 0);
  assert.equal(center.y, 0);
});

test('stepDampedParallax smoothly interpolates toward target and freezes cleanly when modal is open', () => {
  const next = stepDampedParallax({ x: 0, y: 0 }, { x: 1, y: -1 }, 0.1, false);
  assert.equal(next.x, 0.1);
  assert.equal(next.y, -0.1);

  const frozen = stepDampedParallax({ x: 0.75, y: -0.4 }, { x: -1.2, y: 0.9 }, 0.1, true);
  assert.deepEqual(frozen, { x: 0.75, y: -0.4 });
});

test('crossfade transition duration is 400ms split evenly into 200ms fade-out and 200ms fade-in', () => {
  assert.equal(CROSSFADE_TOTAL_MS, 400);
  assert.equal(CROSSFADE_HALF_MS, 200);
});

test('advanceSecretClickSequence requires three rapid clicks and resets after timeout', () => {
  const c1 = advanceSecretClickSequence({ count: 0, lastClickMs: 0 }, 1000, 3, 900);
  assert.equal(c1.count, 1);
  assert.equal(c1.activated, false);

  const c2 = advanceSecretClickSequence(c1, 1300, 3, 900);
  assert.equal(c2.count, 2);
  assert.equal(c2.activated, false);

  // Stalling longer than window resets back to 1
  const stalled = advanceSecretClickSequence(c2, 2500, 3, 900);
  assert.equal(stalled.count, 1);
  assert.equal(stalled.activated, false);

  const c2b = advanceSecretClickSequence(stalled, 2750, 3, 900);
  const c3 = advanceSecretClickSequence(c2b, 3050, 3, 900);
  assert.equal(c3.activated, true);
  assert.equal(c3.count, 0);
});

test('advanceCircleTrace activates after ~2 full circles in either CW or CCW direction', () => {
  const cx = 100;
  const cy = 100;
  const r = 40;

  // Clockwise 2 circles (step 30 deg = 24 steps = 720 deg; threshold 680 deg triggers around step 23)
  let cwState = createInitialCircleTraceState();
  let cwCompletedAtStep = -1;
  for (let i = 0; i <= 24; i++) {
    const rad = (i * 30 * Math.PI) / 180;
    const res = advanceCircleTrace(
      cwState,
      cx + Math.cos(rad) * r,
      cy + Math.sin(rad) * r,
      cx,
      cy,
      CIRCLE_TRACE_TARGET_DEG
    );
    cwState = res;
    if (res.completed && cwCompletedAtStep === -1) {
      cwCompletedAtStep = i;
    }
  }
  assert.equal(cwState.completed, true);
  assert.ok(cwCompletedAtStep >= 22 && cwCompletedAtStep <= 24);

  // Counter-clockwise 2 circles
  let ccwState = createInitialCircleTraceState();
  for (let i = 0; i <= 24; i++) {
    const rad = (-i * 30 * Math.PI) / 180;
    ccwState = advanceCircleTrace(
      ccwState,
      cx + Math.cos(rad) * r,
      cy + Math.sin(rad) * r,
      cx,
      cy,
      CIRCLE_TRACE_TARGET_DEG
    );
  }
  assert.equal(ccwState.completed, true);
});

test('advanceCircleTrace ignores center jitter and back-and-forth wiggling without false triggers', () => {
  const cx = 100;
  const cy = 100;
  let state = createInitialCircleTraceState();

  // Wiggle back and forth between 0° and 45° repeatedly
  for (let i = 0; i < 30; i++) {
    const angle = i % 2 === 0 ? 0 : Math.PI / 4;
    state = advanceCircleTrace(
      state,
      cx + Math.cos(angle) * 35,
      cy + Math.sin(angle) * 35,
      cx,
      cy
    );
  }
  assert.equal(state.completed, false);

  // Dead-center jitter does not advance progress
  const before = state.cumulativeRad;
  const afterCenter = advanceCircleTrace(state, cx + 2, cy - 2, cx, cy);
  assert.equal(afterCenter.cumulativeRad, before);
});

test('clampTooltipPosition prevents cursor tooltip from clipping stage edges', () => {
  const nearRightEdge = clampTooltipPosition(1190, 20, 1200, 675, 220, 42);
  assert.ok(nearRightEdge.x + 220 <= 1200 - 14);
  assert.ok(nearRightEdge.y >= 14);

  const nearLeftBottom = clampTooltipPosition(5, 670, 1200, 675, 220, 42);
  assert.ok(nearLeftBottom.x >= 14);
  assert.ok(nearLeftBottom.y + 42 <= 675 - 14);
});

test('dust mote generators return deterministic motes inside viewport bounds', () => {
  const a = generateMoonlightDustMotes(28);
  const b = generateMoonlightDustMotes(28);
  assert.equal(a.length, 28);
  assert.deepEqual(a, b);
  for (const mote of a) {
    assert.ok(mote.leftPercent >= 4 && mote.leftPercent <= 96);
    assert.ok(mote.topPercent >= 6 && mote.topPercent <= 92);
  }

  const warmA = generateWarmDustMotes(28);
  const warmB = generateWarmDustMotes(28);
  assert.equal(warmA.length, 28);
  assert.deepEqual(warmA, warmB);
  assert.ok(warmA.every((m) => m.warmth === 'candle' || m.warmth === 'ember'));

  const foyerA = generateFoyerDustMotes(28);
  const foyerB = generateFoyerDustMotes(28);
  assert.equal(foyerA.length, 28);
  assert.deepEqual(foyerA, foyerB);

  const theaterA = generateTheaterDustMotes(28);
  const theaterB = generateTheaterDustMotes(28);
  assert.equal(theaterA.length, 28);
  assert.deepEqual(theaterA, theaterB);
});

test('Foyer, Arcade, Theater, and Library ASSET_MANIFEST and diegetic hitboxes are wired cleanly', () => {
  assert.equal(ASSET_MANIFEST.rooms.foyer.midground, './assets/Foyer.jpg.jpeg');
  assert.equal(ASSET_MANIFEST.rooms.arcade.midground, './assets/Arcade%20with%20map.jpg.jpeg');
  assert.equal(ASSET_MANIFEST.rooms.theater.midground, './assets/theater.jpeg');
  assert.equal(ASSET_MANIFEST.rooms.library.midground, './assets/library_mid.jpeg');

  const foyer = ROOM_CONFIGS.foyer;
  assert.equal(foyer.hotspots.length, 3);
  const portrait = foyer.hotspots.find((h) => h.id === 'bio-resume-folio');
  assert.ok(portrait?.hitbox);
  assert.equal(portrait.kind, 'bio-folio');
  assert.equal(foyer.wingKicker, 'Identity & Secrets');
  assert.ok(!foyer.wingKicker.includes('Wing'));
  assert.equal(portrait.placeholderTag, 'Identity & Credentials');
  assert.ok(!portrait.placeholderTag.includes('Wing'));
  assert.ok(portrait.summary.includes('Arizona State University (4.0 GPA)'));
  assert.ok(!portrait.placeholderTag.includes('PROJECT PLACEHOLDER'));
  const safeStub = foyer.hotspots.find((h) => h.id === 'hidden-safe-stub');
  assert.equal(safeStub?.hiddenFromStage, true);
  const plaque = foyer.hotspots.find((h) => h.id === 'blue-armor-plaque');
  assert.ok(plaque?.hitbox);
  assert.equal(plaque.kind, 'plaque');
  assert.equal(plaque.visualVariant, 'gold-plaque');
  assert.ok(plaque.plaqueText?.includes('First wake the shade he loves the most'));
  assert.ok(plaque.plaqueText?.includes("maker's gaze to break the painted seal"));
  assert.equal(foyer.doorways?.length, 3);
  assert.deepEqual(
    foyer.doorways?.map((d) => d.target),
    ['library', 'theater', 'arcade']
  );
  assert.deepEqual(foyer.secretSequence?.order, [
    'blue-armor',
    'gold-armor',
    'bio-resume-folio',
  ]);
  assert.equal(foyer.secretSequence?.unlockHotspotId, 'hidden-safe-stub');

  const theater = ROOM_CONFIGS.theater;
  assert.equal(theater.hotspots.length, 5);
  assert.ok(theater.hotspots.every((h) => Boolean(h.hitbox)));
  assert.deepEqual(
    theater.hotspots.map((h) => h.id),
    [
      'immersive-theater-pixera',
      'stage-managers-prompt-book',
      'music-stand-high-hopes',
      'board-game-ttrpg-design',
      'xr-spatial-prototypes',
    ]
  );
  const mainStage = theater.hotspots.find((h) => h.id === 'immersive-theater-pixera');
  assert.ok(mainStage);
  assert.equal(mainStage.title, 'Forgetful Little Seedlings');
  assert.equal(mainStage.placeholderTag, 'WING II · BLACK BOX THEATER');
  assert.equal(mainStage.subtitle, '');
  assert.equal(mainStage.markdownAssetUrl, './assets/seedlings%20description.md');
  assert.equal(mainStage.galleryAfterDescription, true);
  assert.equal(mainStage.galleryImages?.length, 4);
  assert.equal(
    mainStage.galleryImages?.[1]?.caption,
    '360° panorama — healing land. Empty theater'
  );
  assert.deepEqual(mainStage.externalLinks, [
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
  ]);
  const stageManager = theater.hotspots.find((h) => h.id === 'stage-managers-prompt-book');
  assert.ok(stageManager);
  assert.equal(stageManager.title, 'The Made Maid');
  assert.equal(stageManager.placeholderTag, 'WING II · BLACK BOX THEATER');
  assert.equal(stageManager.subtitle, '');
  assert.equal(stageManager.markdownAssetUrl, './assets/Made_Maid_desc.md');
  assert.equal(Boolean(stageManager.galleryAfterDescription), false);
  assert.equal(stageManager.galleryColumns, 3);
  assert.deepEqual(
    stageManager.galleryImages?.map((img) => ({ src: img.src, caption: img.caption })),
    [
      { src: './assets/Made%20Maid%20Cover.jpg', caption: 'Cover & prop sheet' },
      { src: './assets/Made%20Maid%20pg1.jpg', caption: 'Annotated script & blocking' },
      { src: './assets/Made%20Maid%20Music.jpg', caption: 'Vocal & arrangement packet' },
    ]
  );
  assert.equal(stageManager.hitbox?.top, 72);
  assert.equal(stageManager.hitbox?.height, 23);
  const musicStand = theater.hotspots.find((h) => h.id === 'music-stand-high-hopes');
  assert.ok(musicStand);
  assert.equal(musicStand.hotspotLabel, 'Music Stand');
  assert.equal(musicStand.title, 'High Hopes');
  assert.equal(musicStand.placeholderTag, 'WING II · BLACK BOX THEATER');
  assert.equal(musicStand.subtitle, '');
  assert.equal(musicStand.markdownAssetUrl, './assets/High_Hopes_desc.md');
  assert.equal(musicStand.galleryAfterDescription, true);
  assert.deepEqual(
    musicStand.galleryImages?.map((img) => ({ src: img.src, caption: img.caption, wide: img.wide })),
    [
      {
        src: './assets/High_Hopes_pg1.jpg',
        caption: 'Handwritten arrangement (Page 1)',
        wide: true,
      },
    ]
  );
  const boardGame = theater.hotspots.find((h) => h.id === 'board-game-ttrpg-design');
  assert.ok(boardGame);
  assert.equal(boardGame.title, 'Dragons & Dice Rolls');
  assert.equal(boardGame.placeholderTag, 'WING II · BLACK BOX THEATER');
  assert.equal(boardGame.subtitle, '');
  assert.equal(boardGame.markdownAssetUrl, './assets/DDR_description.md');
  assert.equal(boardGame.galleryColumns, 3);
  assert.equal(boardGame.galleryImages?.length, 3);
  assert.ok(boardGame.galleryImages?.every((img) => !img.caption));
  assert.ok(boardGame.hitbox && boardGame.hitbox.width * boardGame.hitbox.height > 17.5 * 14.5);
  assert.deepEqual(boardGame.externalLinks, [
    {
      label: 'Visit Webpage',
      url: 'https://questweight-studios.mailerpage.io/dungeon-dice-rolls',
    },
  ]);
  const xrSlot = theater.hotspots.find((h) => h.id === 'xr-spatial-prototypes');
  assert.ok(xrSlot);
  assert.equal(xrSlot.placeholderTag, 'WING II · BLACK BOX THEATER');
  assert.equal(xrSlot.subtitle, '');
  assert.ok(xrSlot.hitbox && xrSlot.hitbox.left >= 75 && xrSlot.hitbox.width <= 15);
  assert.ok(boardGame.hitbox && xrSlot.hitbox && boardGame.hitbox.left + boardGame.hitbox.width <= xrSlot.hitbox.left);
  assert.ok(xrSlot.markdownFallback?.includes("hasn't started yet"));
  assert.ok(xrSlot.markdownFallback?.includes('looking forward to building'));
  assert.equal(theater.doorways?.length, 3);
  assert.deepEqual(
    theater.doorways?.map((d) => d.target),
    ['foyer', 'arcade', 'library']
  );
  assert.equal(
    theater.doorways?.find((d) => d.target === 'arcade')?.hoverLabel,
    'Offstage Left: Arcane Arcade'
  );
  assert.equal(
    theater.doorways?.find((d) => d.target === 'library')?.hoverLabel,
    'Offstage Right: Grand Library'
  );

  const library = ROOM_CONFIGS.library;
  assert.equal(library.wingKicker, 'Wing III · Writing & Tactile Craft');
  assert.equal(library.hotspots.length, 5);
  const cookbook = library.hotspots.find((h) => h.id === 'hand-bound-cookbook');
  assert.ok(cookbook);
  assert.equal(cookbook.placeholderTag, 'WING III · GRAND LIBRARY');
  assert.equal(cookbook.subtitle, '');
  assert.equal(cookbook.markdownAssetUrl, './assets/cookbook_desc.md');
  assert.equal(cookbook.galleryAfterDescription, true);
  assert.equal(cookbook.galleryColumns, 3);
  assert.deepEqual(
    cookbook.galleryImages?.map((img) => ({ src: img.src, caption: img.caption })),
    [
      { src: './assets/cookbook_cover_photo.jpg', caption: "Cover illustration (Chan '24)" },
      { src: './assets/interior_cookbook_photo.jpg', caption: 'Interior recipe spread' },
      {
        src: './assets/cookbook_back_photo.jpg',
        caption: 'Back cover blurbs (Zombie Cid & Boyd Edwards)',
      },
    ]
  );
  assert.ok(!cookbook.expectedAssets.some((a) => a.includes('cookbook_photo.webp') || a.includes('cookbookPhoto')));
  const forSale = library.hotspots.find((h) => h.id === 'writers-digest-runner-up');
  assert.ok(forSale);
  assert.equal(forSale.title, 'FOR SALE');
  assert.equal(forSale.placeholderTag, 'WING III · GRAND LIBRARY');
  assert.equal(forSale.subtitle, '');
  assert.equal(forSale.markdownAssetUrl, './assets/FOR_SALE_desc.md');
  assert.equal(forSale.storyAssetUrl, './assets/FOR_SALE_story.txt');
  assert.equal(forSale.galleryAfterDescription, true);
  assert.equal(forSale.galleryColumns, 2);
  assert.deepEqual(
    forSale.galleryImages?.map((img) => ({ src: img.src, caption: img.caption })),
    [
      { src: './assets/FOR%20SALE%20pg1.jpg', caption: 'Handwritten draft & cutout (Page 1)' },
      { src: './assets/FOR%20SALE%20pg2.jpg', caption: 'Handwritten draft (Page 2)' },
    ]
  );
  assert.deepEqual(forSale.externalLinks, [
    {
      label: "Read on Writer's Digest",
      url: 'https://www.writersdigest.com/wd-competitions/your-story-113',
    },
  ]);
  const fiction = library.hotspots.find((h) => h.id === 'unpublished-fiction');
  assert.ok(fiction);
  assert.equal(fiction.hotspotLabel, 'Fiction');
  assert.equal(fiction.title, 'The Boy Who Made The Mountain Laugh');
  assert.equal(fiction.placeholderTag, 'WING III · GRAND LIBRARY');
  assert.equal(fiction.markdownAssetUrl, './assets/TBWMTML.md');
  assert.equal(fiction.galleryAfterDescription, true);
  const graphicNovel = library.hotspots.find((h) => h.id === 'wondergrok-archive');
  assert.ok(graphicNovel);
  assert.equal(graphicNovel.hotspotLabel, 'Graphic Novel');
  assert.equal(graphicNovel.title, 'The Bones of Zarahemla');
  assert.equal(graphicNovel.placeholderTag, 'WING III · GRAND LIBRARY');
  assert.equal(graphicNovel.markdownAssetUrl, './assets/amaleki_desc.md');
  assert.equal(graphicNovel.galleryAfterDescription, true);
  const clueScrap = library.hotspots.find((h) => h.id === 'library-pillar-clue-scrap');
  assert.ok(clueScrap?.hitbox);
  assert.equal(clueScrap.kind, 'clue-scrap');
  assert.equal(clueScrap.speedrunCategory, null);
  assert.ok(clueScrap.hitbox.width <= 5 && clueScrap.hitbox.height <= 7);
  assert.ok(clueScrap.scrapText && clueScrap.scrapText.length > 40);
  assert.equal(library.doorways?.length, 3);
  const librarySecret = library.doorways?.find((d) => d.isSecret);
  assert.ok(librarySecret);
  assert.equal(librarySecret.target, 'arcade');
  assert.equal(librarySecret.requiredClicks, 3);
  assert.equal(librarySecret.hideTooltip, true);
  assert.equal(librarySecret.confirmPrompt, 'You Found a Secret Passage! Enter?');

  const arcade = ROOM_CONFIGS.arcade;
  assert.equal(arcade.hotspots.length, 5);
  assert.ok(arcade.hotspots.every((h) => Boolean(h.hitbox)));
  const pong = arcade.hotspots.find((h) => h.id === 'pong-cabinet');
  assert.ok(pong);
  assert.equal(pong.markdownAssetUrl, './assets/Pong%20Description.md');
  assert.equal(pong.placeholderTag, 'WING I · ARCANE ARCADE');
  assert.equal(pong.subtitle, '');
  assert.ok(pong.markdownFallback?.includes('## Post-Mortem'));
  assert.equal(pong.codeUrl, 'https://github.com/Offuttjer/Pong');
  assert.ok(!pong.placeholderTag.includes('PROJECT PLACEHOLDER'));
  const randomLand = arcade.hotspots.find((h) => h.id === 'random-land-generator');
  assert.ok(randomLand);
  assert.equal(randomLand.markdownAssetUrl, './assets/Random%20Land%20Generator.md');
  assert.equal(randomLand.previewImageUrl, './assets/land_map.png');
  assert.equal(randomLand.placeholderTag, 'WING I · ARCANE ARCADE');
  assert.equal(randomLand.subtitle, '');
  assert.ok(randomLand.markdownFallback?.includes('## Post-Mortem'));
  assert.equal(randomLand.codeUrl, 'https://github.com/Offuttjer/Random-Land-generator');
  assert.ok(!randomLand.placeholderTag.includes('PROJECT PLACEHOLDER'));
  const enigma = arcade.hotspots.find((h) => h.id === 'enigma-simulator');
  const poetry = arcade.hotspots.find((h) => h.id === 'snarky-poetry-generator');
  assert.ok(enigma?.hitbox && poetry?.hitbox);
  assert.equal(enigma.title, 'Rotor Machine (CSE 240)');
  assert.equal(enigma.placeholderTag, 'WING I · ARCANE ARCADE');
  assert.equal(enigma.subtitle, '');
  assert.equal(enigma.markdownAssetUrl, './assets/enigma_description.md');
  assert.ok(enigma.hitbox.top + enigma.hitbox.height <= poetry.hitbox.top);
  assert.equal(poetry.title, 'Sophisticated Snarky Poetry Generator');
  assert.equal(poetry.placeholderTag, 'WING I · ARCANE ARCADE');
  assert.equal(poetry.subtitle, '');
  assert.equal(poetry.markdownAssetUrl, './assets/snarky%20poetry%20generator.md');
  assert.equal(poetry.codeUrl, 'https://github.com/Offuttjer/poetry');
  assert.equal(arcade.doorways?.length, 3);
  const fireplaceSecret = arcade.doorways?.find((d) => d.isSecret);
  assert.ok(fireplaceSecret);
  assert.equal(fireplaceSecret.target, 'library');
  assert.equal(fireplaceSecret.activationMode, 'circle-trace');
  assert.equal(fireplaceSecret.hideTooltip, true);
  assert.equal(fireplaceSecret.confirmPrompt, 'You Found a Secret Passage! Enter?');
});

test('advanceClickSequence unlocks strictly on blue-armor -> gold-armor -> portrait and resets on any other click', () => {
  const order = ['blue-armor', 'gold-armor', 'bio-resume-folio'];

  // Correct order completes on 3rd click
  const s1 = advanceClickSequence(0, 'blue-armor', order);
  assert.deepEqual(s1, { nextStep: 1, matched: true, completed: false });
  const s2 = advanceClickSequence(s1.nextStep, 'gold-armor', order);
  assert.deepEqual(s2, { nextStep: 2, matched: true, completed: false });
  const s3 = advanceClickSequence(s2.nextStep, 'bio-resume-folio', order);
  assert.deepEqual(s3, { nextStep: 0, matched: true, completed: true });

  // Intervening background click resets progress to 0
  const afterBlue = advanceClickSequence(0, 'blue-armor', order);
  const afterGold = advanceClickSequence(afterBlue.nextStep, 'gold-armor', order);
  const afterBackground = advanceClickSequence(afterGold.nextStep, null, order);
  assert.deepEqual(afterBackground, { nextStep: 0, matched: false, completed: false });
  const afterPortrait = advanceClickSequence(afterBackground.nextStep, 'bio-resume-folio', order);
  assert.equal(afterPortrait.completed, false);

  // Wrong order (gold -> blue -> portrait) does not complete
  const w1 = advanceClickSequence(0, 'gold-armor', order);
  assert.equal(w1.nextStep, 0);
  const w2 = advanceClickSequence(w1.nextStep, 'blue-armor', order);
  assert.equal(w2.nextStep, 1);
  const w3 = advanceClickSequence(w2.nextStep, 'bio-resume-folio', order);
  assert.deepEqual(w3, { nextStep: 0, matched: false, completed: false });
});

test('secret passage confirmation note shows once per passage and never repeats afterward', () => {
  const prompt = 'You Found a Secret Passage! Enter?';
  const libraryKey = getSecretPassageKey('library', 'arcade');
  const arcadeKey = getSecretPassageKey('arcade', 'library');

  let seen = new Set<string>();
  assert.equal(shouldShowSecretPassagePrompt(seen, libraryKey, prompt), true);
  assert.equal(shouldShowSecretPassagePrompt(seen, arcadeKey, prompt), true);

  seen = markSecretPassagePromptSeen(seen, libraryKey);
  assert.equal(shouldShowSecretPassagePrompt(seen, libraryKey, prompt), false);
  assert.equal(shouldShowSecretPassagePrompt(seen, arcadeKey, prompt), true);

  seen = markSecretPassagePromptSeen(seen, arcadeKey);
  assert.equal(shouldShowSecretPassagePrompt(seen, libraryKey, prompt), false);
  assert.equal(shouldShowSecretPassagePrompt(seen, arcadeKey, prompt), false);
  assert.equal(shouldShowSecretPassagePrompt(new Set(), libraryKey, undefined), false);
});

test('all four rooms wire ambient Easter egg candles, Foyer goblins, Arcade fireplace flare, and windows', () => {
  for (const roomId of ['foyer', 'arcade', 'theater', 'library'] as const) {
    const props = ROOM_CONFIGS[roomId].ambientProps ?? [];
    assert.ok(props.some((p) => p.kind === 'candle'), `${roomId} should have clickable candles`);
  }

  const foyerProps = ROOM_CONFIGS.foyer.ambientProps ?? [];
  assert.ok(foyerProps.filter((p) => p.kind === 'goblin').length >= 4);
  const mugGoblin = foyerProps.find((p) => p.kind === 'goblin-mug');
  assert.ok(mugGoblin && (mugGoblin.quips?.length ?? 0) >= 2);
  assert.ok(foyerProps.some((p) => p.kind === 'window'));

  const arcadeProps = ROOM_CONFIGS.arcade.ambientProps ?? [];
  const hearth = arcadeProps.find((p) => p.kind === 'fireplace');
  assert.ok(hearth);
  // Fireplace flame-flare sits strictly inside the burning logs, leaving the circle-trace rim open
  assert.ok(hearth.hitbox.left >= 54 && hearth.hitbox.left + hearth.hitbox.width <= 66);

  const theaterProps = ROOM_CONFIGS.theater.ambientProps ?? [];
  assert.ok(theaterProps.some((p) => p.kind === 'window'));
  assert.ok(theaterProps.some((p) => p.id === 'theater-window-top-left' && p.kind === 'window'));
  assert.ok((ROOM_CONFIGS.library.ambientProps ?? []).some((p) => p.kind === 'window'));
});

test('isPointInRect supports rim tolerance so nested hearth logs never cancel circle traces', () => {
  const rect = { left: 500, top: 400, right: 760, bottom: 640 };
  assert.equal(isPointInRect(600, 520, rect), true);
  assert.equal(isPointInRect(494, 520, rect, 8), true);
  assert.equal(isPointInRect(485, 520, rect, 8), false);
  assert.equal(isPointInRect(600, 646, rect, 8), true);
  assert.equal(isPointInRect(600, 655, rect, 8), false);
});

test('safe combination digits 4-2-7 are wired only on Pong, The Made Maid, and The Boy Who Made The Mountain Laugh', () => {
  const withClues = (['foyer', 'arcade', 'theater', 'library'] as const).flatMap((roomId) =>
    ROOM_CONFIGS[roomId].hotspots
      .filter((h) => Boolean(h.vaultClue))
      .map((h) => ({ room: roomId, id: h.id, vaultClue: h.vaultClue! }))
  );

  assert.deepEqual(withClues, [
    {
      room: 'arcade',
      id: 'pong-cabinet',
      vaultClue: { digit: '4' },
    },
    {
      room: 'theater',
      id: 'stage-managers-prompt-book',
      vaultClue: {
        digit: '2',
        hint: 'Have you read that you should not laugh, it angers the mountain?',
      },
    },
    {
      room: 'library',
      id: 'unpublished-fiction',
      vaultClue: { digit: '7' },
    },
  ]);
});

