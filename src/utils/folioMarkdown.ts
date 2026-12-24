export type MarkdownInlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'boldItalic'; value: string }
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

export const RANDOM_LAND_GENERATOR_FALLBACK = `## Description
A C++ particle-deposition ("dirtball") terrain generator that goes beyond the class assignment to encode full-color \`.bmp\` biome maps from scratch with no external graphics libraries. It takes user parameters, drops dirtballs onto a 2D grid (\`land_raw.txt\`), normalizes elevation to a max of 255 (\`land_normalized.txt\`), renders an ASCII preview, and writes binary headers and pixel bytes to a \`.bmp\` file.
* **Structure:** I built this procedurally without objects. I did normalize, render a map in ASCII, and encode it in BMP. Everything is in \`dirtball.cpp\`, passing terrain data through multiple intermediate text files.
* **Goal:** Demonstrate file I/O and array manipulation, and go beyond the assignment to build something visually cool.

## Post-Mortem
* **What Went Right:** Saving intermediate stages (\`land_raw.txt\`, \`land_normalized.txt\`, \`land_polished.txt\`) made debugging the terrain math way easier. It was difficult to figure out that I needed to pad the lines and how the BMP header worked, but I got it working reliably.
* **Trade-Offs & Tech Debt:** I didn't build with modularity in mind. The simulation, normalization, ASCII rendering, and BMP encoding all live together in \`dirtball.cpp\`. On a v2 pass, I'd split those into focused modules (\`TerrainGrid\`, \`Normalizer\`, \`BmpWriter\`) and add deterministic seeds.
* **Next Iterations:** A neighbor-averaging smoothing pass for softer coastlines, steepest-descent river carving, and cleaner CLI presets.`;

export const SNARKY_POETRY_GENERATOR_FALLBACK = `## Description
A playful Python experiment built shortly after \`gpt-4o-mini\` rolled out (late 2024) that pairs \`nltk\` text processing with the OpenAI API inside a \`tkinter\` interface to generate structured, snarky verse.

* **Structure:** A single 224-line Python script (\`Snarky Poetry generator.py\`) combining \`nltk\` tokenization/POS tagging (\`NN\`, \`VB\`, \`JJ\`, \`RB\`), a \`theme_inversions\` dictionary (10 earnest-to-snarky flips), 10 poem structures, and a \`tkinter\` GUI with \`.txt\` export.
* **Goal:** Lean into a silly premise and learn prompt engineering by testing how well constraints (poetic form, rhyme scheme, and theme inversion) could steer an LLM.

## Post-Mortem
* **What Went Right:** Treating this as a prompt-engineering playground worked—filtering input down to key parts of speech and flipping themes (like *love* to *dystopia* or *hope* to *cynicism*) before building the prompt gave the poems a lot more comedic personality than passing raw user text straight to the model. Logging the final prompt (\`DEBUG: Prompt sent to OpenAI:\`) also made it easy to see what the model was actually receiving.
* **Trade-Offs & Tech Debt:** A couple of features were wired up halfway while prototyping: the \`Short / Medium / Long\` length slider updates its label without feeding into the prompt (\`max_tokens=100\` is hardcoded), and \`poem_structures\` defines line counts and syllable patterns that \`generate_poem()\` never actually inserts into the prompt. Also, the OpenAI call runs directly inside the \`generate_poem()\` button handler, so the UI waits synchronously for each response.
* **Next Iterations:** Wire the length slider and syllable/line constraints into the prompt, move API calls off the main UI thread.`;

export const FORGETFUL_LITTLE_SEEDLINGS_FALLBACK = `# Forgetful Little Seedlings

## Description
Audience members wrote a painful memory on a seed packet and carried it into the room with them. Sharp friction hit first—surround sound, 360-degree wall and floor projections, and community voice recordings pulled the weight to the surface. Then the space softened into calm catharsis. We closed in communal joy and dance.
## Role
Project Manager & Experience Designer, ASU MIX Center
## Post-Mortem
- **Scope & Creative Triage:** Many of our team's ideas were genuinely great. Saying "not yet" was hard. I spent heavy energy managing everyone's time. Even so, we still lacked a working dress rehearsal an hour before curtain call.
- **Management Fix:** Next time, I will set an earlier scope freeze. Better to cut a great idea early than run into curtain without a full dress rehearsal.
## Credits
- Production & spatial media team: ASU MIX Center cohort (Aubry Dalley, Jeremy Offutt, Ethan Pole, Christopher Roth).
- Archive & clip captures: Aubry Dalley.

- **Recording Note:** The linked Drive clips show specific sections (Uncomfortable Scene, Narration, Contemplative Dance). They are not one continuous 360° capture.`;

export const DRAGONS_DICE_ROLLS_FALLBACK = `# Dragons & Dice Rolls

## Description
As Lead Game Designer, I developed a cooperative storytelling board game inspired by D&D. Our goal was to make the fantasy storytelling people love, without the massive time investment, accessible to both RPG veterans and nerd-adjacent players. Quirky item and flashback cards (like the *Self Inflating Hero Vest* or *Watermelon Helm*) give players absurd prompts to spin into shared stories.

## Role
Co-Founder & Lead Game Designer, Questweight Studios LLC

## Post-Mortem
- **What went well:** The *applause token*—a resource players hand to each other to reward great storytelling. Even with no mechanical downside to giving it away, players loved it, and it noticeably boosted table participation.
- **What broke:** We built separate systems for diplomacy, combat, and puzzles that ended up feeling like three different games jammed into one box. Sessions also ran longer than planned because players talked and riffed far more than we anticipated.
- **Going forward:** My partner and I are going separate ways on direction. While he prefers to polish and stitch the existing systems together, my takeaway is to simplify and rebuild around the strongest core: prompt-driven communal storytelling and the applause-token reward loop.

link to webpage: https://questweight-studios.mailerpage.io/dungeon-dice-rolls`;

export const XR_SPATIAL_PROTOTYPES_FALLBACK = `## Status
VR development under *XR & Spatial Prototypes* hasn't started yet—this slot is open for future headset and spatial interaction experiments, and I'm looking forward to building in that space.`;

export const ENIGMA_DESCRIPTION_FALLBACK = `# Rotor Machine (CSE 240)

## Description
I built a two-wheel, Enigma-inspired rotor cipher in C++ for CSE 240, earning an A while working within a starter architecture dictated by the assignment. The CLI parses flags (\`-i\`, \`-e\`, \`-d\`, \`-r\`) to load configuration data, open input/output streams, set rotor starting positions, and run encode or decode passes. In Fablewright Manor's point-and-click framing, I see it as a great fit for a hidden coded message that players decode using the rotor rules—even though it shipped as a standalone command-line tool.

## Role
C++ Developer (CSE 240 Coursework)

## Post-Mortem
- **Pragmatic triage over over-engineering:** I originally tried to isolate argument parsing in a \`checkFlag\` helper using pass-by-reference parameters, but ran into C-string/flag bugs and variable-shadowing headaches. Pulling the parsing back into \`main()\`—and adding explicit bounds and stream checks—got a reliable build across the finish line.
- **What's missing:** It only handles a constrained alphabet rather than full alphanumeric text or Unicode. Adding a third rotor would be straightforward mechanical expansion, that would mirror the historical machine.
- **If I rebuilt it for fun:** I'd port the core cipher to JavaScript for browser-native puzzles, and I'd love to explore expressing the rotor state transitions in a purely functional language like Scheme to see how immutable state changes the math.`;

export const THE_MADE_MAID_FALLBACK = `# The Made Maid

## Description
I managed *The Made Maid* inside a prison setting where everything—scripts, cues, and arrangements—had to be handwritten. Working with brand-new actors and singers, we blended absurd comedy with ensemble vocal pieces, including a Queen compilation, an original arrangement of Panic! At the Disco's *High Hopes*, and *The Lion Sleeps Tonight*, turning tight constraints into onstage bits.

## Role
Stage Manager and Creative Contributor (Handwritten Production)

## Post-Mortem
- **First-time performers & pacing:** Adrenaline made new actors rush lines and skip audience beats, so the director's planning note to pause for laughs became a survival rule.
- **Vocal ambition vs. staging:** The Queen compilation was brutal and could have used simplification, though freezing while the director silently "rocked out" to an unheard guitar solo landed as a highlight. Walking and singing *The Lion Sleeps Tonight* dipped our vocal quality, yet stayed good enough for the room.
- **Scavenged props & constraint workflow:** Getting every prop gathered by dress rehearsal took serious legwork when materials were whatever we could find—including a mop with barrettes playing the princess. Next time, I'd love to learn modern theater tech and keep a cleaner backup of cues, while still respecting the resourcefulness those limits forced.`;

export const FOR_SALE_FALLBACK = `# FOR SALE

## Description
I wrote *FOR SALE* for the *Writer's Digest* "Your Story" competition (earning a runner-up placement) after a creepy contest prompt photo reminded me of the childhood fairy tale *Boney Legs*. I pictured the thankless job of a real estate agent trying to move Baba Yaga's cottage—and structured the piece as a straight-faced property listing that gradually leaks what's actually happening inside.

## Role
Author (Flash Fiction / Satire)

## Post-Mortem
- **Why the word limit helped:** My first draft ran much longer. Cutting it down to fit the contest cap forced me to make every word do double duty—a lesson in language density I've carried into my satire and fiction ever since.
- **Finding the deadpan balance:** My original tone was so straight that early readers took it at face value and missed the joke entirely. I had to dial up the "ham" and sharpen the euphemisms so the cover-up was visible without breaking the real-estate voice.
- **Looking back:** Reading it now, a few of the witch tropes (*spellbinding*, *eye-of-newt*, *shrunken heads*) are a little on the nose. If I rewrote it today, I'd pull back on the obvious signposts and trust subtler, more bureaucratic real-estate spin to carry the horror.`;

export const HIGH_HOPES_FALLBACK = `# High Hopes

## Description
An original handwritten ensemble vocal arrangement of *High Hopes* prepared for *The Made Maid* inside a prison theater setting where all sheet music, cues, and vocal parts had to be charted by hand.

## Role
Arranger & Stage Manager (Handwritten Vocal Arrangement)

## Post-Mortem
- **Full markdown loading:** This folio loads \`/assets/High_Hopes_desc.md\` at runtime as soon as that file is present in \`public/assets/\`.
- **Constraint-driven arranging:** Charting ensemble vocal parts on paper forced clear, singable harmonies built around first-time performers and tight rehearsal time.`;

export const COOKBOOK_FALLBACK = `# Hand-Bound Prison Cookbook

## Description
*What to Eat When You're Trapped in a Convenience Store During a Zombie Apocalypse* is a self-published, hand-bound prison cookbook written to turn commissary staples into practical, morale-boosting meals. Illustrated by Chan ('24) and featuring tongue-in-cheek back-cover blurbs from Zombie Cid and Boyd Edwards, the book pairs step-by-step recipes with hand-drawn diagrams—culminating in 25 hand-bound and sold copies.

## Role
Author, Book Designer & Binder (Self-Published Edition)

## Post-Mortem
- **Tactile craft under constraint:** Designing, collating, and hand-binding 25 physical copies inside a restricted environment demanded clean layouts, durable binding, and visual diagrams that read clearly on black-and-white pages.
- **Clarity in the kitchen:** Recipes like *Beef Stroganoff*, *Birthday Rice Bowls*, and *Bratwurst* relied on exact commissary item counts, times, and diagrams (including an improvised microwave double-boiler) so readers could cook with limited tools.
- **Source markdown loading:** This folio fetches \`/assets/cookbook_desc.md\` at runtime as its primary source of truth, falling back to this summary until that file is placed in \`public/assets/\`.`;

export const AMALEKI_GRAPHIC_NOVEL_FALLBACK = `# The Bones of Zarahemla

## Description
A spoiler-free preview slot for *The Bones of Zarahemla*, an original graphic novel project in development. Full narrative pitch, worldbuilding notes, and visual framing load automatically from \`/assets/amaleki_desc.md\` when present in \`public/assets/\`.

## Role
Creator & Writer (Graphic Novel in Development)

## Post-Mortem
- **Visual storytelling notes:** Keeps *Description* above any future concept art or card slot and *Post-Mortem* reflections below—with no full chapters or spoilers.
- **Source markdown loading:** Add \`public/assets/amaleki_desc.md\` to replace this teaser automatically at runtime.`;

export const KIVU_FICTION_FALLBACK = `# The Boy Who Made The Mountain Laugh

## Description
A spoiler-free preview slot for *The Boy Who Made The Mountain Laugh*, an original fiction manuscript in development. Full synopsis, metadata, and craft reflections load automatically from \`/assets/TBWMTML.md\` when present in \`public/assets/\`.

## Role
Author (Original Fiction Manuscript)

## Post-Mortem
- **Craft & revision notes:** Keeps *Description* above any future visual/card slot and *Post-Mortem* reflections below—with no full chapters or spoilers.
- **Source markdown loading:** Add \`public/assets/TBWMTML.md\` to replace this teaser automatically at runtime.`;

const INLINE_TOKEN_RE = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;

export function parseInlineMarkdown(text: string): MarkdownInlineToken[] {
  const tokens: MarkdownInlineToken[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_TOKEN_RE)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, idx) });
    }
    const raw = match[0];
    if (raw.startsWith('***') && raw.endsWith('***')) {
      tokens.push({ type: 'boldItalic', value: raw.slice(3, -3) });
    } else if (raw.startsWith('**') && raw.endsWith('**')) {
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

    if (line.startsWith('# ')) {
      flushParagraph();
      flushList();
      continue;
    }

    if (/^link to webpage:\s*https?:\/\//i.test(line)) {
      flushParagraph();
      flushList();
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      flushParagraph();
      listBuffer.push(parseInlineMarkdown(line.replace(/^[-*]\s+/, '')));
      continue;
    }

    if (/^\*\*[^*]+:\*\*/.test(line)) {
      flushParagraph();
      flushList();
      blocks.push({
        type: 'paragraph',
        tokens: parseInlineMarkdown(line),
      });
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}
