## Description
A playful Python experiment built shortly after `gpt-4o-mini` rolled out (late 2024) that pairs `nltk` text processing with the OpenAI API inside a `tkinter` interface to generate structured, snarky verse.

* **Structure:** A single 224-line Python script (`Snarky Poetry generator.py`) combining `nltk` tokenization/POS tagging (`NN`, `VB`, `JJ`, `RB`), a `theme_inversions` dictionary (10 earnest-to-snarky flips), 10 poem structures, and a `tkinter` GUI with `.txt` export.
* **Goal:** Lean into a silly premise and learn prompt engineering by testing how well constraints (poetic form, rhyme scheme, and theme inversion) could steer an LLM.

## Post-Mortem
* **What Went Right:** Treating this as a prompt-engineering playground worked—filtering input down to key parts of speech and flipping themes (like *love* to *dystopia* or *hope* to *cynicism*) before building the prompt gave the poems a lot more comedic personality than passing raw user text straight to the model. Logging the final prompt (`DEBUG: Prompt sent to OpenAI:`) also made it easy to see what the model was actually receiving.
* **Trade-Offs & Tech Debt:** A couple of features were wired up halfway while prototyping: the `Short / Medium / Long` length slider updates its label without feeding into the prompt (`max_tokens=100` is hardcoded), and `poem_structures` defines line counts and syllable patterns that `generate_poem()` never actually inserts into the prompt. Also, the OpenAI call runs directly inside the `generate_poem()` button handler, so the UI waits synchronously for each response.
* **Next Iterations:** Wire the length slider and syllable/line constraints into the prompt, move API calls off the main UI thread.
