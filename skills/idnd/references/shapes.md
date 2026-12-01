# Shapes & Signatures (Composition Before Style)

Load this on every new build or heavy redesign, together with [worlds.md](worlds.md). A **world** decides material (palette, type voice, surface mood). A **shape** decides structure (what leads, what follows, where the action sits, what the visitor remembers). Dealing both separately is what stops two projects from arriving at the same stack of hero → three cards → FAQ → footer.

---

## 1. Deal a Shape (Never Invent the Default Stack)

```bash
node <skill-dir>/scripts/shape.mjs deal --mode <marketing|app|docs|showcase|component> \
  [--prompt "<the user's request>"] [--log .idnd/log.json] [--json]
```

The dealer returns **3 sharply different macrostructures** that fit the mode, ranked by the prompt's job, and excludes shapes used in the last 3 builds in `.idnd/log.json`. It also guarantees a different hero posture and nav between its picks.

- If the user wants choices: show the 3 in one plain sentence each and recommend one.
- If the user said *"go ahead"*: pick the strongest fit, state why in one line, build.
- After shipping, log the shape **and** the world in the same entry:
  ```bash
  node <skill-dir>/scripts/world.mjs log --world <slug> --shape <shape-slug> \
    --mode <mode> --summary "<short title>"
  ```

The full deck (16 shapes) lives in [shapes.json](shapes.json). `node <skill-dir>/scripts/shape.mjs list` and `show <slug>` print it without JSON.

---

## 2. Use the Shape as a Constraint, Not a Script

A shape supplies five things: **hero posture**, **hero layout (`heroLayout`)**, **nav**, **first section**, and a **section order** (plus an explicit **Forbid** rule). Keep those; change the content to the product's own nouns. **Never collapse a full-width, rail, or stacked shape back into a 50/50 text-left / bordered-box-right hero.**

| Hero posture | What leads from viewport one | Best when |
|---|---|---|
| `stage` | The real working software/UI built in code (never fake boxes) | A software tool the visitor should try |
| `instrument` | The actual working view, no welcome screen or debug bar | App screens, dashboards, settings |
| `editorial` | Full-width headline or asymmetric 4+8 spread into real content | Words/menus/indexes are the product |
| `specimen` | Narrow spec rail + 8–9 col full-scale artifact or table | Physical goods, print, type, architecture |
| `field` | One honest supplied picture, map, or place detail (not CSS rectangles) | Places, galleries with real visuals |
| `banner` | Full-width dated masthead + horizontal schedule/menu ledger | Newsletters, events, bakeries, launches |
| `counter` | Full-width offer or price set huge + hairline inclusions list | A single concrete offer |
| `manifest` | Single-column poster statement + quiet bottom detail band | Movements, launches, conferences |

**One idea per screen, clean fold.** The hero is the first screen and only the first screen. Its text is a headline (≤ 7 words / ~50 chars), one sentence (≤ 12 words), and one action. Size the hero cleanly for `1280×800` so the next section's heading is never sliced in half at the bottom edge. Six to nine sections total (five on a thin prompt), about 80 visible words per screen, 450 at most. Fullness comes from scale and real material, never from more words or decorative boxes.

---

## 3. Choose the Signature Before Writing Code

The **signature** is the one thing a visitor would remember after three seconds: the strongest real thing this product has, shown at its best on the first screen. A number drawn as decoration is not a signature; the real price, the live status, the map, the artifact is.

Write it in the Direction block. If you cannot name it, the shape is wrong or the material inventory is missing — go back, do not start styling.

**Mirror test:** Would a neighbouring prompt in the same category get this exact combination of shape, hero, nav, and signature? If yes, change one decision and say which one.

**Swap test:** Cover the product name. If the headline or hero would work unchanged for a competitor, rewrite it using a noun only this product owns.

---

## 4. Composition Rules That Survive Every World

1. **Vary composition, not vocabulary.** If two adjacent sections share the same column structure and alignment, change one of them. Alternate whitespace, hairline, tinted well, full-width visual, and table seams.
2. **One primary action per screen.** More than three secondary actions go behind a quieter menu. Every button names its verb and object.
3. **One container width, one column gap below the hero, one radius per nesting level** (`inner = outer - padding`, min 4px). Never more centred heading groups than left-aligned ones.
4. **Clean alignment lines.** Count the left x-origin of every heading and body block: an orderly page has 2–3 vertical anchors. Five or six is a defect.
5. **Pictures lead at most one section below the hero**, never two in a row. No picture takes more than a third of the page below the hero. Library or user photos only — never a drawn stand-in for a real photo.
6. **Squint test at 480px.** Blur your eyes: the hierarchy must survive. Then check at 390×844 that a heading and one action are visible above the fold.
7. **Worst case, not demo case.** One plausible hard fixture (long names, large counts, unbreakable strings) must not break a row, a heading, or a table. Never choose demo data that makes the design look good by accident.

---

## 5. Failure Patterns: Default → Why → Detect → Repair

When a page feels generic even though every Floor rule passes, name the pattern before patching values:

| Pattern | Default → why → detect → repair |
|---|---|
| **Cardification** | Every group in a bordered box → safe but flat → count boxes on one screen → downgrade most to whitespace or a hairline. |
| **Zigzag monotony** | Alternating image-left/image-right → a template rhythm → look at the section structure only → break with a table, a quote, or a full-width artifact. |
| **Micro-label noise** | Tiny tracked labels above every heading → looks "designed" → count labels → delete all but real metadata. |
| **Happy-path-only** | Controls with no loading/empty/error state → fastest to draw → switch states → ship shape-matched skeletons and plain recovery copy. |
| **Hero wash** | Tinted gradient panel behind a floating mockup → category cliché → cover the logo → use a real stage, specimen, or editorial opener. |

Fix the named pattern, then re-run `check.mjs`. Do not keep polishing the discarded look: if the shape is wrong, change the shape.
