export type MarkdownInlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'code'; value: string };

export type MarkdownBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'hr' }
  | { type: 'paragraph'; tokens: MarkdownInlineToken[] }
  | { type: 'list'; items: MarkdownInlineToken[][] };

export const PONG_DESCRIPTION_FALLBACK = `## Description
This is Classic Pong built from scratch in Python (3.12) and Pygame (2.6) with a twist. I included a variant called **Quad Pong**, a four-sided survival mode where the game ends as soon as the first player gives up 5 points.

* **Structure:** I aimed to practice clean OOP principles (and learned along the way that I didn't do as well on this project as I would have liked). I split the codebase across eight modules and used \`pygame.math.Vector2\` for movement and collisions.
* **Goal:** Build the original from scratch without a tutorial to practice OOP, game loops, and splitting code into clean modules.

---

## Post-Mortem

### What Went Right
* **Making the AI Fun to Beat:** Making a computer opponent *perfect* in Pong is easy; making it *beatable* is the real challenge. I solved this by introducing an invisible "lead" ball that travels ahead of the actual ball for the AI to track, paired with a bit of randomness in the AI paddle's speed so it reacts naturally rather than playing robotically.
* **Modular Structure:** Breaking the project into separate modules made it much easier to extend the Classic Pong code into Quad Pong, and I kept the core game loop structure clean.
* **Using the Right Tools:** I gave myself permission to rely on tools others have already built (\`Pygame\` and \`pygame.math.Vector2\`), which made development far more enjoyable than trying to code everything from scratch in C.

### What Broke & Trade-Offs
* **Local Input Bottleneck:** Cramming 3 players onto one keyboard and 1 onto the mouse wasn't realistic. If I were to develop this further, I would split Quad Pong up so players could join from separate computers.
* **Inheritance Mistake:** Because the ball and paddle shared several features, I initially made the ball a child of the \`Paddle\` class. That caused headaches later on, and it taught me firsthand what I had been taught in class about proper abstraction and inheritance.

### Next Iterations
* Add controller support for local Quad Pong—or networking so it can be played over the internet.
* Add audio, visual polish (like hit effects), and a cleaner UI.`;

const INLINE_TOKEN_RE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;

export function parseInlineMarkdown(text: string): MarkdownInlineToken[] {
  const tokens: MarkdownInlineToken[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_TOKEN_RE)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, idx) });
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({ type: 'italic', value: raw.slice(1, -1) });
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) });
    }
    lastIndex = idx + raw.length;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}

export function parseFolioMarkdown(markdown: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const lines = markdown.split(/\r?\n/);
  let listBuffer: MarkdownInlineToken[][] = [];
  let paragraphLines: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    blocks.push({
      type: 'paragraph',
      tokens: parseInlineMarkdown(paragraphLines.join(' ')),
    });
    paragraphLines = [];
  };

  const flushList = () => {
    if (listBuffer.length === 0) return;
    blocks.push({ type: 'list', items: listBuffer });
    listBuffer = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (/^-{3,}$/.test(line)) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'hr' });
      continue;
    }

    if (line.startsWith('### ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
      continue;
    }

    if (line.startsWith('## ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      flushParagraph();
      listBuffer.push(parseInlineMarkdown(line.replace(/^[-*]\s+/, '')));
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}
