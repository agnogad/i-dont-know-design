# Surface Modes & Greenfield Build Flow (`build`)

Load this file when creating a new page, app screen, dashboard, component, or doing a full visual redesign.

---

## 1. Pre-Flight, Material Inventory, Then Ask Once (Zero Jargon)

**Before asking anything**, inspect the repo and the product: `design.md` / `DESIGN.md` (a locked system wins), `.idnd/project.md`, theme files, `package.json`, and a reachable URL/dev server or screenshots. Say in one short block what you will preserve, what you will introduce, and what material exists. Never ask a question the code already answers.

Then write the **material inventory** in one line before proposing a look:
- **real:** every concrete thing supplied (name, claim, prices, dates, places, numbers).
- **pictures:** what the page shows and where each image comes from (user's files, screenshots of the real product, the product built in code, or honest empty slots).
- **absent:** every proof it will not have (logos, quotes, metrics nobody gave).

A picture that is absent becomes a type-led, table/menu-led, or full-width editorial decision—never a drawn SVG stand-in, abstract CSS colored rectangles, or an oversized box with one giant number/time just to fill a right column. If you have neither real photography nor an interactive software UI to stage, refuse the 50/50 split hero and pick a full-width or rail-led shape (`editorial-spread`, `bulletin`, `manifesto-poster`, `offer-counter`). If the page looks empty, that is a composition problem, not a content problem.

Ask **at most 4 plain questions in one short message**—skipping anything already answered in the prompt:

> *Before I design this, 4 quick things (or just say **go ahead** and I'll make smart defaults and explain them):*
> 1. **What it does & who uses it:** One sentence on the product and where people use it (at a desk all day, one-handed on a phone, quick visit from a link).
> 2. **The #1 action:** What is the main thing a user should do on this screen?
> 3. **Real material you have:** Any real screenshots, photos, numbers, prices, or quotes? (I never invent fake testimonials or customer counts—if you don't have photos yet, I'll design around type/real UI or mark clean slots to fill later.)
> 4. **The feel (2–3 everyday words):** e.g., *"calm and sharp"*, *"warm and friendly"*, *"dense like a pro tool"*, *"bold and punchy"*—plus any brand color or logo you already have.

Never ask for CSS values, font names, or design jargon. Treat vague feel words as a brief to translate, not a vibe to guess, and **never let an aesthetic adjective stand alone in your plan**: *"premium"* → contrast ratios, type scale (`clamp()`), and ≤ 2 hues; *"restrained"* → accent under 5% of viewport and 1 motion moment (`motion.md`); *"editorial / dynamic"* → tracking (`-0.03em`), duration (`620ms`), and easing (`cubic-bezier(0.22, 1, 0.36, 1)`); *"simple"* → state exactly what was deleted. Delete any word you cannot translate into a concrete decision. If the user says *"I don't know, you decide"* or *"go ahead"*, pick smart defaults, state your assumptions in 2 lines, and proceed.

**Calibration dials (only if they change the plan):** `variance` (1 centered → 10 brutalist), `motion` (1 still → 10 choreographed), `density` (1 spacious 24–96px → 10 dense 8–32px), `assets` (1 type-only → 10 picture-led), `brand fidelity` (1 interpret → 10 pixel-exact). Set them from evidence in the brief; if changing a dial would not change the layout, drop it from the plan.

---

## 2. Choose the Surface Mode

Pick the mode from **this specific surface**, not the overall company:

### A. Marketing (`marketing`) — Landing pages, pricing, product launches
- **Goal:** Visitor understands the offer and acts within seconds.
- **First screen (`1280×800`):** Headline (≤ 7 words / ~50 chars), 1 plain sentence (≤ 12 words), primary action, and the dealt shape's signature—all visible cleanly above the fold. Size the hero (`min-height: calc(100svh - var(--header-h))` or deliberate spacing) so the next section's heading is **never sliced in half** at `y = 800`, and never let a fixed bottom bar cover content behind it.
- **Word budget:** ~80 visible words per screen height (~400–450 words total for a landing page). Fullness comes from scale, structure, and real visuals—never filler paragraphs.
- **No fake right-hand hero boxes:** Only use a 2-column split with a framed product stage on the right when building a real, working software/tool preview (`product-stage`). For physical places, studios, events, and craft without photos, lead with full-width typography, real menus/schedules, or a narrow spec rail beside a full-scale table/index.
- **Job Anatomy (refuse the generic SaaS template):** Build sections around what the visitor actually came to do:
  - *Software / API / Dev tool (`sign up` / `try`):* Working product view or install command in hero → named capabilities shown as real screens/examples → code/integration → real pricing → FAQ → repeat primary action. Never end with an unasked newsletter box.
  - *Book / Local Venue / Restaurant (`book` / `visit`):* Room/food photo or today's hours + booking action in nav & hero → menu/schedule → location/hours → repeat booking.
  - *Commerce (`buy`):* Product + price + options up front → product in use → craft/specs → shipping/guarantee → repeat offer.
  - *Newsletter / Event (`subscribe` / `attend`):* Sample issue or date/place/lineup up front → archive/schedule → subscribe/ticket action.
  - *Studio / Portfolio (`hire`):* Work index first (name, client, year) → short capability list → plain contact.
  - *Every job ends with the same action repeated plainly, plus the practical details that close the decision (price, where, when, terms). Never end with an unasked newsletter box.*
- **Section variety:** Alternate layout mass and surface rungs (whitespace, hairline, tinted well, full-width visual/table). Never repeat 3 equal icon-above-text cards down the page. **If two adjacent sections share the same column structure and alignment, change one of them**—vary composition, not vocabulary.

### B. App (`app`) — Dashboards, SaaS tools, editors, settings, native mobile apps
- **Goal:** Visitor finishes their task quickly and reliably every day.
- **Chrome stays quiet:** Neutral surfaces (`Graphite` or native system surfaces) prevent eye fatigue during long sessions; reserve color for the primary action, active selection, semantic status, and 1–2 focal data moments.
- **World boundary:** A starter world lends **palette, typography, density, and one signature detail**—never weird navigation, marketing heroes, or costume controls.
- **Content first, quiet not lifeless:** Open directly on what the user came to work on (their orders, tasks, messages, queue)—not *"Welcome back!"* above 3 generic stat cards. Quiet chrome does not mean pale empty space: use a clear active selection/detail pane or action drawer so the workspace feels solid and immediately usable.
- **Density fits frequency:** Daily pro tools should be scannable and crisp (32–40px desktop controls with 44px touch hit-targets; dense tables over stacks of cards).
- **Mandatory data states (wired, never debug chrome):** Every async region supports `loading` (shape-matched skeleton), `empty` (triggered by an unmatched search/filter, with 1 clear action), `error` (plain cause + Retry), and `full`. **Never** render a `"Preview state: Full | Loading | Empty | Error"` toolbar or `"Sample view"` / `"Sample timetable"` badges inside the app UI, and never display contradictory mode banners at the same time (e.g., a Rest Day warning above an active Training checklist).
- **URL & undo discipline (web):** Filters, tabs, and pagination live in the URL; destructive actions support Undo or explicit confirmation.

### C. Docs (`docs`) — Guides, articles, changelogs, knowledge bases
- **Goal:** Effortless reading and fast finding.
- Body text 16–18px, measure 60–75ch, line-height 1.6–1.75, clear heading hierarchy (more space above headings than below), sticky TOC on desktop, and code blocks on a crisp contrasting surface with copy buttons (never faint border-only boxes that blend into the page).

### D. Showcase (`showcase`) — Portfolios, galleries, case studies
- **Goal:** The work itself speaks immediately from viewport one.
- Let full-bleed or generously scaled artifacts lead; keep nav, captions, and metadata minimal and quiet.

### E. Component (`component`) — Single control, form, modal, card, table
- Skip page layout, hero, and footer.
- Build the component using semantic tokens + **all 8 interactive states** (`default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `error`, `success`) and include a simple preview showing every state when appropriate.

---

## 3. Lock the Direction Before Writing Code

1. **Check for an existing brand or locked system:** If `design.md`, `DESIGN.md`, `.idnd/project.md`, or existing code has a real brand (logo, intentional color, font system), inherit it—do not invent a replacement unless the user asked for a full redesign. If refinements preserve it and a redesign must replace it, say which one this is.
2. **Deal a shape *and* a world.** The shape decides structure; the world decides material. Never skip the shape dealer and let the first-screen stack fall back to a template:
   ```bash
   node <skill-dir>/scripts/shape.mjs deal --mode <mode> [--prompt "<request>"] [--log .idnd/log.json]
   node <skill-dir>/scripts/world.mjs deal --mode <mode> [--prompt "<request>"] [--log .idnd/log.json]
   ```
   Review the 3 deals in each ([shapes.md](shapes.md), [worlds.md](worlds.md)), pick the strongest fit, and state why in one line. Show all three if the user wants to choose. A world is material, never a layout; a shape is layout, never a color palette.
3. **Name the signature before styling:** the one real thing a visitor remembers after three seconds, shown on the first screen. Run the **mirror test** (would a neighbouring prompt in this category get the same shape + hero + nav + signature? change one decision if so) and the **swap test** (would the headline survive a competitor's name swapped in? rewrite it with a noun only this product owns).
4. **Present a Direction block** (zero jargon) and wait for confirmation (skip waiting if user said *"go ahead"*):

```markdown
**Direction (`idnd`)**
- **Mode & World & Shape:** Marketing · Swiss Grid (crisp off-white, black ink, one signal red) · Specimen sheet (the real artifact at true scale)
- **What users do first:** See the map they would buy and click "Get this map" without scrolling
- **Signature:** A real folded map detail at full size in the hero; everything around it stays quiet
- **Sections:** Specimen → Variants → Close detail → How it's printed → Ordering → Repeat action
- **What we're avoiding:** Centered hero with a floating mockup, 3 equal feature cards, fake "10,000+ customers"
- **Real material:** Product name, two real map titles, printing method; no logos/quotes/photos yet (clean slots)
- **Platform:** Web (single HTML file)
```
5. **Pre-emit critique (before any code):** Score the *plan* 1–5 on Philosophy (is there a POV?), Hierarchy (one clear first read?), Execution (can it be built well with available material?), Specificity (cover + swap tests?), Restraint (one bright moment?), Variety (adjacent sections differ?). Any axis under 3 forces a one-line revision **before** writing CSS. This is a critique of the plan, not a report to the user.

---

## 4. Build Order (First Viewport First)

1. **Write tokens first:** Create or update semantic CSS `:root` variables, Tailwind theme tokens, or native theme roles (`craft-tokens.md`) before styling components.
2. **Build the first screen only, then stop and look:** On `marketing`/`showcase`, write navigation + hero and render it at `1280×800` and `390×844` before writing a single lower section. On `app`, write the shell + primary working view + its states before secondary panels. If the first screen fails the core job or the agreed direction, rebuild it rather than patching the rest. When a subagent is available, give it only the hero screenshot + Direction for a fresh-context hero review ([reviewer.md](reviewer.md)); in-thread, step back and re-read it cold against the 5 review points.
3. **Show the real thing, never filler or debug leaks:**
   - Software: build a realistic interactive preview of the actual product with plausible domain data (put any illustrative-data disclaimer quietly in the footer or closing summary—never `"Sample view"` or `"Preview state"` pills in the UI).
   - Physical business/place without photos: lead with real schedules, menus, prices, dimensions, or a full-width typographic poster/index; never draw clip-art SVGs, abstract CSS colored rectangles, or oversized empty time/number cards to fake a visual column.
   - Missing facts (address, phone, launch date): use an explicit subtle placeholder slot (max 2 per page) and list them in the **Material Ask** at the end.
   - Use one plausible **worst-case fixture** behind the demo: long names, large counts, unbreakable strings. Demo data chosen to make the design look good is itself a defect. Check that fixture at 320px and 200% zoom.
   - Import every non-system font explicitly (`<link>`, `@import`, `@font-face`, or font package) before referencing it in CSS.
4. **Verify:**
   - Run `node <skill-dir>/scripts/check.mjs <files> --json` and fix all Floor findings (fix or waive Reflex findings).
   - Render and look at 375, 1280×800, 1920 + dark mode + reduced motion; check that the capture is not blank and matches the current file. If you cannot render, list it under **Not checked**—do not claim a visual pass from code inspection alone.
   - Run a fresh-context review ([reviewer.md](reviewer.md)) if subagents are available: 1 inspection → 1 fix batch → 1 confirming pass.
   - Log **both** the world and the shape for future anti-repetition:
     ```bash
     node <skill-dir>/scripts/world.mjs log --world <slug> --shape <shape-slug> --mode <mode> --summary "<short title>" --log .idnd/log.json
     ```

---

## 5. Closing Output (Teach in Plain English)

Always close a `build` response with:
1. **Result & how to open it** (URL, dev command, or file path) + linter/review status.
2. **Why it works (3–5 plain-English bullets):** Briefly explain key choices without jargon—e.g.:
   - *"Put your actual invoice preview in the first screen instead of 3 feature cards so visitors understand the tool in 3 seconds."*
   - *"Kept the sidebar neutral gray so the overdue red badges actually stand out."*
   - *"Left out fake testimonials and stats; once you have 2 real quotes, drop them into the slot below pricing."*
3. **Material Ask (if any):** Exact list of real photos, links, or facts the developer can swap in later, naming the single asset that would improve the page most.
4. **Not checked:** Honest list of anything not verified (e.g., live browser render, mobile device test, performance profiling).
