import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  AMALEKI_GRAPHIC_NOVEL_FALLBACK,
  COOKBOOK_FALLBACK,
  DRAGONS_DICE_ROLLS_FALLBACK,
  ENIGMA_DESCRIPTION_FALLBACK,
  FOR_SALE_FALLBACK,
  FORGETFUL_LITTLE_SEEDLINGS_FALLBACK,
  HIGH_HOPES_FALLBACK,
  KIVU_FICTION_FALLBACK,
  parseFolioMarkdown,
  parseInlineMarkdown,
  PONG_DESCRIPTION_FALLBACK,
  RANDOM_LAND_GENERATOR_FALLBACK,
  SNARKY_POETRY_GENERATOR_FALLBACK,
  THE_MADE_MAID_FALLBACK,
} from './folioMarkdown';

test('parseInlineMarkdown parses bold, italic, code spans, and plain text accurately', () => {
  const tokens = parseInlineMarkdown(
    'Built **Quad Pong** with *beatable* `pygame.math.Vector2` logic.'
  );
  assert.deepEqual(tokens, [
    { type: 'text', value: 'Built ' },
    { type: 'bold', value: 'Quad Pong' },
    { type: 'text', value: ' with ' },
    { type: 'italic', value: 'beatable' },
    { type: 'text', value: ' ' },
    { type: 'code', value: 'pygame.math.Vector2' },
    { type: 'text', value: ' logic.' },
  ]);
});

test('parseFolioMarkdown structures Description and Post-Mortem headings, dividers, and bullets', () => {
  const blocks = parseFolioMarkdown(PONG_DESCRIPTION_FALLBACK);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  const h3s = blocks.filter((b) => b.type === 'h3').map((b) => b.text);
  const hrs = blocks.filter((b) => b.type === 'hr');
  const lists = blocks.filter((b) => b.type === 'list');

  assert.deepEqual(h2s, ['Description', 'Post-Mortem']);
  assert.deepEqual(h3s, [
    'What Went Right',
    'What Broke & Trade-Offs',
    'Next Iterations',
  ]);
  assert.equal(hrs.length, 1);
  assert.equal(lists.length, 4);
});

test('PONG_DESCRIPTION_FALLBACK stays in sync with public/assets/Pong Description.md', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/Pong Description.md');
  const diskContent = fs.readFileSync(filePath, 'utf8').trim();
  assert.equal(PONG_DESCRIPTION_FALLBACK.trim(), diskContent);
  assert.ok(!diskContent.includes('Ball.py'));
  assert.ok(diskContent.includes('eight modules'));
});

test('RANDOM_LAND_GENERATOR_FALLBACK stays in sync with public/assets/Random Land Generator.md', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/Random Land Generator.md');
  const diskContent = fs.readFileSync(filePath, 'utf8').trim();
  assert.deepEqual(
    parseFolioMarkdown(RANDOM_LAND_GENERATOR_FALLBACK),
    parseFolioMarkdown(diskContent)
  );
  const blocks = parseFolioMarkdown(diskContent);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  const lists = blocks.filter((b) => b.type === 'list');
  assert.deepEqual(h2s, ['Description', 'Post-Mortem']);
  assert.equal(lists.length, 2);
});

test('SNARKY_POETRY_GENERATOR_FALLBACK stays in sync with public/assets/snarky poetry generator.md', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/snarky poetry generator.md');
  const diskContent = fs.readFileSync(filePath, 'utf8').trim();
  assert.deepEqual(
    parseFolioMarkdown(SNARKY_POETRY_GENERATOR_FALLBACK),
    parseFolioMarkdown(diskContent)
  );
  const blocks = parseFolioMarkdown(diskContent);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  const lists = blocks.filter((b) => b.type === 'list');
  assert.deepEqual(h2s, ['Description', 'Post-Mortem']);
  assert.equal(lists.length, 2);
});

test('FORGETFUL_LITTLE_SEEDLINGS_FALLBACK stays in sync with public/assets/seedlings description.md', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/seedlings description.md');
  const diskContent = fs.readFileSync(filePath, 'utf8').trim();
  assert.equal(FORGETFUL_LITTLE_SEEDLINGS_FALLBACK.trim(), diskContent);
  const blocks = parseFolioMarkdown(diskContent);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  assert.deepEqual(h2s, ['Description', 'Role', 'Post-Mortem', 'Credits']);
  assert.ok(!blocks.some((b) => b.type === 'paragraph' && b.tokens.some((t) => t.value.startsWith('# '))));
  assert.ok(diskContent.includes('Project Manager & Experience Designer, ASU MIX Center'));
  assert.ok(diskContent.includes('scope freeze'));
  assert.ok(diskContent.includes('Aubry Dalley'));
  assert.ok(diskContent.includes('Recording Note:'));
});

test('DRAGONS_DICE_ROLLS_FALLBACK stays in sync with public/assets/DDR_description.md', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/DDR_description.md');
  const diskContent = fs.readFileSync(filePath, 'utf8').trim();
  assert.equal(DRAGONS_DICE_ROLLS_FALLBACK.trim(), diskContent);
  const blocks = parseFolioMarkdown(diskContent);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  assert.deepEqual(h2s, ['Description', 'Role', 'Post-Mortem']);
  assert.ok(!blocks.some((b) => b.type === 'paragraph' && b.tokens.some((t) => t.value.startsWith('# '))));
  assert.ok(!blocks.some((b) => b.type === 'paragraph' && b.tokens.some((t) => /^link to webpage:/i.test(t.value))));
  assert.ok(diskContent.includes('applause token'));
  assert.ok(diskContent.includes('three different games jammed into one box'));
  assert.ok(diskContent.includes('separate ways on direction'));
});

test('ENIGMA_DESCRIPTION_FALLBACK stays in sync with public/assets/enigma_description.md', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/enigma_description.md');
  const diskContent = fs.readFileSync(filePath, 'utf8').trim();
  assert.equal(ENIGMA_DESCRIPTION_FALLBACK.trim(), diskContent);
  const blocks = parseFolioMarkdown(diskContent);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  assert.deepEqual(h2s, ['Description', 'Role', 'Post-Mortem']);
  assert.ok(!blocks.some((b) => b.type === 'paragraph' && b.tokens.some((t) => t.value.startsWith('# '))));
  assert.ok(diskContent.includes('CSE 240'));
  assert.ok(diskContent.includes('checkFlag'));
  assert.ok(diskContent.includes('Scheme'));
});

test('THE_MADE_MAID_FALLBACK stays in sync with public/assets/Made_Maid_desc.md', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/Made_Maid_desc.md');
  const diskContent = fs.readFileSync(filePath, 'utf8').trim();
  assert.equal(THE_MADE_MAID_FALLBACK.trim(), diskContent);
  const blocks = parseFolioMarkdown(diskContent);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  assert.deepEqual(h2s, ['Description', 'Role', 'Post-Mortem']);
  assert.ok(!blocks.some((b) => b.type === 'paragraph' && b.tokens.some((t) => t.value.startsWith('# '))));
  const listBlock = blocks.find((b) => b.type === 'list');
  assert.ok(listBlock && listBlock.type === 'list' && listBlock.items.length === 3);
  assert.ok(listBlock.items.every((item) => item[0]?.type === 'bold'));
  assert.ok(diskContent.includes('High Hopes'));
  assert.ok(diskContent.includes('mop with barrettes'));
});

test('FOR_SALE_FALLBACK stays in sync with public/assets/FOR_SALE_desc.md', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/FOR_SALE_desc.md');
  const diskContent = fs.readFileSync(filePath, 'utf8').trim();
  assert.equal(FOR_SALE_FALLBACK.trim(), diskContent);
  const blocks = parseFolioMarkdown(diskContent);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  assert.deepEqual(h2s, ['Description', 'Role', 'Post-Mortem']);
  assert.ok(!blocks.some((b) => b.type === 'paragraph' && b.tokens.some((t) => t.value.startsWith('# '))));
  const listBlock = blocks.find((b) => b.type === 'list');
  assert.ok(listBlock && listBlock.type === 'list' && listBlock.items.length === 3);
  assert.ok(listBlock.items.every((item) => item[0]?.type === 'bold'));
  assert.ok(diskContent.includes('Baba Yaga'));
  assert.ok(diskContent.includes('deadpan balance'));
});

test('HIGH_HOPES_FALLBACK parses cleanly into Description, Role, and Post-Mortem', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/High_Hopes_desc.md');
  const source = fs.existsSync(filePath)
    ? fs.readFileSync(filePath, 'utf8').trim()
    : HIGH_HOPES_FALLBACK.trim();
  const blocks = parseFolioMarkdown(source);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  assert.deepEqual(h2s, ['Description', 'Role', 'Post-Mortem']);
  assert.ok(!blocks.some((b) => b.type === 'paragraph' && b.tokens.some((t) => t.value.startsWith('# '))));
  const listBlock = blocks.find((b) => b.type === 'list');
  assert.ok(listBlock && listBlock.type === 'list' && listBlock.items.length >= 1);
  assert.ok(listBlock.items.every((item) => item[0]?.type === 'bold'));
});

test('COOKBOOK_FALLBACK parses cleanly into Description, Role, and Post-Mortem', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/cookbook_desc.md');
  const source = fs.existsSync(filePath)
    ? fs.readFileSync(filePath, 'utf8').trim()
    : COOKBOOK_FALLBACK.trim();
  const blocks = parseFolioMarkdown(source);
  const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  assert.deepEqual(h2s, ['Description', 'Role', 'Post-Mortem']);
  assert.ok(!blocks.some((b) => b.type === 'paragraph' && b.tokens.some((t) => t.value.startsWith('# '))));
  const listBlock = blocks.find((b) => b.type === 'list');
  assert.ok(listBlock && listBlock.type === 'list' && listBlock.items.length >= 1);
  assert.ok(listBlock.items.every((item) => item[0]?.type === 'bold'));
});

test('AMALEKI and KIVU fallbacks parse cleanly into Description, Role, and Post-Mortem', () => {
  for (const [assetName, fallback] of [
    ['amaleki_desc.md', AMALEKI_GRAPHIC_NOVEL_FALLBACK],
    ['TBWMTML.md', KIVU_FICTION_FALLBACK],
  ] as const) {
    const filePath = path.resolve(process.cwd(), 'public/assets', assetName);
    const source = fs.existsSync(filePath)
      ? fs.readFileSync(filePath, 'utf8').trim()
      : fallback.trim();
    const blocks = parseFolioMarkdown(source);
    const h2s = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
    assert.deepEqual(h2s, ['Description', 'Role', 'Post-Mortem']);
    assert.ok(!blocks.some((b) => b.type === 'paragraph' && b.tokens.some((t) => t.value.startsWith('# '))));
  }
});

test('parseFolioMarkdown separates bold metadata lines and parses bold-italic tokens', () => {
  const blocks = parseFolioMarkdown('**Genre:** Literary Fantasy\n**Status:** ***Draft in progress***');
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].type, 'paragraph');
  assert.equal(blocks[1].type, 'paragraph');
  if (blocks[1].type === 'paragraph') {
    assert.equal(blocks[1].tokens[0]?.type, 'bold');
    assert.ok(blocks[1].tokens.some((t) => t.type === 'boldItalic' && t.value === 'Draft in progress'));
  }
});
