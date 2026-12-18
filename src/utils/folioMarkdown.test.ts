import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  parseFolioMarkdown,
  parseInlineMarkdown,
  PONG_DESCRIPTION_FALLBACK,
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
