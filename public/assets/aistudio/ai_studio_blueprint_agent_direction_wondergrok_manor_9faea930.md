# Website Blueprint & Direction: WonderGrok Manor (Jeremy Offutt Portfolio)

> **MANDATORY FIRST STEP FOR THE AGENT:**
> **Set up the shared theme, navigation bar, and empty placeholder pages for all routes listed in these requirements first. Do not build the full page content yet.**
>
> Stop after completing the shared theme, persistent navigation bar, routing structure, and clean placeholder shells for each route so we can verify the foundation before filling in individual rooms, interactive components, and media.

---

## 1. Project Overview & Audience

* **Owner:** Jeremy Offutt
* **Site Title:** `Jeremy Offutt — WonderGrok Manor`
* **Primary Audience:** Game Studios & XR Studios (Recruiters, Art Directors, Lead Designers, Engineers).
* **Identity & Tone:** Earnest, whimsical, systems-minded, and tactile. Captures Jeremy’s background across **Computer Science**, **Game Design (board, video, XR)**, **Immersive Theater / Spatial Media**, and **Fiction & Nonfiction Writing** (inspired by epic fantasy archives like Brandon Sanderson, Patrick Rothfuss, and *Pathfinder*).
* **Core Concept:** An interactive **2.5D Illustrated Storybook Diorama** ("Mind Palace" mansion) paired with a one-click **Recruiter Speedrun Mode** (a scannable 60-second studio briefing view).

---

## 2. Shared Theme & Visual Direction

### Aesthetic North Star
* Think *Pentiment*, *Hollow Knight*, and *Inscryption*—warm, candlelit, hand-crafted, and editorial.
* **Strictly Avoid:** Generic dark-mode SaaS purple/neon-cyan palettes, Tron cyberpunk grids, floating glowing MMO quest orbs, or `scale()` hover animations that clip furniture into walls.

### Color Palette (CSS Variables / Theme Tokens)
* **Primary Background (Deep Espresso):** `#120e0b`
* **Elevated Surface (Warm Shadow):** `#1c1511`
* **Primary Text (Aged Parchment):** `#e9dec9`
* **Muted Text (Faded Ink):** `#a8967c`
* **Primary Accent (Antique Brass):** `#c59b53`
* **Warm Highlight (Candle Amber):** `#e08a42`
* **Secondary Accent (Muted Verdigris):** `#5c8d89`

### Typography
* **Display / Headings:** `Cormorant Garamond` (Google Fonts)
* **Editorial Body:** `EB Garamond` (Google Fonts)
* **Technical Metadata / Labels / Code:** `IBM Plex Mono` (Google Fonts)

### UI Surface & Interaction Principles
* **Modals / Drawers:** Tactile dark-vellum / parchment-trimmed folio containers with subtle brass hairline borders (`rgba(197, 155, 83, 0.35)`).
* **Icons:** Use lightweight system emojis (`🏰`, `🏛️`, `🕹️`, `🎭`, `📚`, `🗝️`, `⚡`, `🔊`) as **temporary placeholders** only (custom brass SVG icons will be swapped in during a later pass).
* **Transitions:** Smooth atmospheric crossfade (~450ms) between rooms.
* **No Cluttered Chrome:** Do **not** add a Quick-Inspect Dock beneath the viewport or bulky page headers in Explore Mode. Let the 2.5D stage dominate the viewport with only the minimal top bar and a quiet bottom-left room title plate.

---

## 3. Shared Persistent Navigation Bar

Build a single, sleek, sticky top navigation bar (`h-16`) shared across all routes:

1. **Left — Brand Identity:**
   * `🏰 JEREMY OFFUTT` with subtle subtitle `WONDERGROK MANOR` (links to `/foyer`).
2. **Center — 4 Manor Wing Tabs:**
   * `🏛️ Foyer` (`/foyer`)
   * `🕹️ Arcade` (`/arcade`)
   * `🎭 Theater` (`/theater`)
   * `📚 Library` (`/library`)
   * Active tab highlights with a subtle antique-brass border and warm tint.
3. **Right — Utility Controls:**
   * **Clue Counter Button:** `🗝️ 0/3` (placeholder trigger for the future Hidden Safe puzzle journal).
   * **Sound Toggle Button:** `🔊 / 🔇` (stateful toggle placeholder for future tactile Web Audio).
   * **Recruiter Speedrun Toggle:** Antique-brass primary button `⚡ Recruiter Speedrun` (navigates to `/speedrun`, or returns to the last visited room when already in Speedrun mode).

---

## 4. Routes & Empty Placeholder Page Specifications

*(Remember: In this first step, create only the route shells, shared layout wrapper, and clean visual placeholders for the image layers and project slots listed below. Do NOT build out full interactive minigames, full copy, or complex SVG art yet.)*

### Route 1: `/` & `/foyer` — Wing I: The Grand Foyer (Identity & Secrets)
* **Bottom-Left Title Plate:** `Wing I · Identity & Secrets` / `The Grand Foyer`
* **Image Placeholders (2.5D Diorama Stage):**
  * `[IMAGE PLACEHOLDER: foyer_mid.webp]` — Main 16:9 candlelit foyer painting layer.
  * `[IMAGE PLACEHOLDER: foyer_fg.png]` — Foreground mahogany archway & velvet drapes cutout layer.
* **Interactive Hotspot & Project Placeholders (Stubs Only):**
  1. **Ornate Portrait (`[PROJECT PLACEHOLDER: Bio & Resume Folio]`):** Placeholder for Jeremy's Bio, real photo (`jeremy_real_photo.webp`), and downloadable Resume PDF (`Jeremy_Offutt_Resume.pdf`).
  2. **Guestbook Pedestal (`[PROJECT PLACEHOLDER: GitHub & Contact]`):** Placeholder for GitHub profile, LinkedIn, and email links.
  3. **Crooked Tapestry (`[PROJECT PLACEHOLDER: Hidden Safe — Stub Only]`):** Stubbed modal shell for the future 3-clue Easter Egg safe puzzle.
  4. **Arched Doorways:** Navigation links to `/arcade`, `/theater`, and `/library`.

### Route 2: `/arcade` — Wing II: The Arcane Arcade (Clockwork Parlor & Code)
* **Bottom-Left Title Plate:** `Wing II · Clockwork Parlor & Code` / `The Arcane Arcade`
* **Image Placeholders (2.5D Diorama Stage):**
  * `[IMAGE PLACEHOLDER: arcade_mid.webp]` — Main 16:9 mahogany-and-brass game parlor painting (no Tron neon).
  * `[IMAGE PLACEHOLDER: arcade_fg.png]` — Foreground timber beam & hanging lanterns cutout layer.
* **Interactive Hotspot & Project Placeholders (Stubs Only):**
  1. **Pong Cabinet (`[PROJECT PLACEHOLDER: #pong-embed-slot + Post-Mortem]`):** Isolated embed container where Jeremy's own Pong build will be mounted + Post-Mortem & GitHub link placeholder.
  2. **Brick Breaker Cabinet (`[PROJECT PLACEHOLDER: Brick Breaker WIP Devlog]`):** Work-in-progress status card + devlog & GitHub link placeholder.
  3. **Cartography Monitor (`[PROJECT PLACEHOLDER: Random Land Generator]`):** Interactive demo embed slot + procedural algorithm breakdown & GitHub link placeholder.
  4. **Cipher Desk (`[PROJECT PLACEHOLDER: Enigma Machine Simulator]`):** Interactive cipher terminal slot + state-machine breakdown & GitHub link placeholder.

### Route 3: `/theater` — Wing III: The Black Box Theater (XR & Immersive Media)
* **Bottom-Left Title Plate:** `Wing III · XR & Immersive Media` / `The Black Box Theater`
* **Image Placeholders (2.5D Diorama Stage):**
  * `[IMAGE PLACEHOLDER: theater_mid.webp]` — Main 16:9 moody black-box theater painting.
  * `[IMAGE PLACEHOLDER: theater_fg.png]` — Foreground proscenium curtains & truss cutout layer.
* **Interactive Hotspot & Project Placeholders (Stubs Only):**
  1. **Main Stage Screen (`[PROJECT PLACEHOLDER: Immersive Theater Recording & Pixera Pipeline]`):** Video embed placeholder (YouTube/Vimeo) + spatial cue/Pixera systems diagram placeholder.
  2. **Stage Manager's Podium (`[PROJECT PLACEHOLDER: Stage Manager's Prompt Book]`):** Placeholder for the script and production notes from the play Jeremy acted in and stage-managed (in prison).
  3. **Design Workbench (`[PROJECT PLACEHOLDER: Tabletop & XR Prototypes]`):** Placeholder for board game prototypes and XR spatial UX design docs.

### Route 4: `/library` — Wing IV: The Grand Library of WonderGrok (Writing & Tactile Craft)
* **Bottom-Left Title Plate:** `Wing IV · Writing & Tactile Craft` / `The Grand Library of WonderGrok`
* **Image Placeholders (2.5D Diorama Stage):**
  * `[IMAGE PLACEHOLDER: library_mid.webp]` — Main 16:9 Beauty-and-the-Beast candlelit library with moonlit Gothic window.
  * `[IMAGE PLACEHOLDER: library_fg.png]` — Foreground oak bookshelf & brass ladder cutout layer.
* **Interactive Hotspot & Project Placeholders (Stubs Only):**
  1. **Velvet Pedestal (`[PROJECT PLACEHOLDER: Hand-Bound Prison Cookbook]`):** Placeholder for physical binding photos (`cookbook_photo.webp`) and the story of hand-binding and selling 25 copies.
  2. **Published Shelf (`[PROJECT PLACEHOLDER: Writer's Digest Competition Runner-Up]`):** Placeholder for story excerpt and external link to Writer's Digest.
  3. **Manuscripts Desk (`[PROJECT PLACEHOLDER: Unpublished Fiction — Satire & Allegory]`):** Placeholder cards for the left-handedness-in-the-church satire and the political division allegory.
  4. **WonderGrok Reading Table (`[PROJECT PLACEHOLDER: WonderGrok Nonfiction & AI Archive]`):** Placeholder for systems-thinking essays and AI prototyping reflections.

### Route 5: `/speedrun` — Recruiter Speedrun Mode (60-Second Studio Briefing)
* **Purpose:** Clean, scannable, single-page summary view for busy game/XR recruiters—styled in the exact same espresso/parchment/brass theme.
* **Placeholder Sections (Stubs Only):**
  * **Header Card:** `[IMAGE PLACEHOLDER: jeremy_real_photo.webp]`, summary bio placeholder, core discipline tags, Resume PDF button, GitHub/Contact button, and "Return to Manor" button.
  * **3-Column Project Grid:** Clean placeholder cards linking to every project slot across **Games & CS**, **XR & Theater**, and **Writing & Craft**.

---

## 5. Asset & Media Placeholder Contract

Prepare a centralized `ASSET_MANIFEST` (or equivalent config file) with empty/placeholder entries so assets can be dropped in later without refactoring components:

```json
{
  "rooms": {
    "foyer":   { "midground": null, "foreground": null },
    "arcade":  { "midground": null, "foreground": null },
    "theater": { "midground": null, "foreground": null },
    "library": { "midground": null, "foreground": null }
  },
  "media": {
    "realPortrait": null,
    "cookbookPhoto": null,
    "resumePdf": null,
    "theaterVideoEmbedUrl": null
  },
  "builds": {
    "pongEmbedUrl": null
  }
}
```

---

## 6. Explicit Guardrails for Future Sprints

1. **Do NOT code Pong:** Leave `#pong-embed-slot` as a clean container for Jeremy’s own code.
2. **Do NOT build Safe puzzle logic yet:** Keep the Safe modal and Clue Counter as clean stubs until a dedicated sprint.
3. **Do NOT fake painterly artwork with complex inline SVG clip-art:** Use clean, tasteful framed placeholder boxes labeled with their target filenames (`foyer_mid.webp`, etc.) until real art plates are imported.
4. **Keep it modular and bite-sized:** After this Phase 1 scaffold (theme + nav bar + placeholder routes) is verified, we will build out one room or feature per sprint.