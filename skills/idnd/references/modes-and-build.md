# Surface Modes & Greenfield Build Flow (`build`)

Load this file when creating a new page, app screen, dashboard, component, or doing a full visual redesign.

---

## 1. Plain-English Discovery (Ask Once, Zero Jargon)

Before proposing a look, inspect the repo first (so you never ask what `package.json`, theme files, or `.idnd/project.md` already answer). Then ask **at most 4 plain questions in one short message**—skipping anything already answered in the prompt:

> *Before I design this, 4 quick things (or just say **go ahead** and I'll make smart defaults and explain them):*
> 1. **What it does & who uses it:** One sentence on the product and where people use it (at a desk all day, one-handed on a phone, quick visit from a link).
> 2. **The #1 action:** What is the main thing a user should do on this screen?
> 3. **Real material you have:** Any real screenshots, photos, numbers, prices, or quotes? (I never invent fake testimonials or customer counts—if you don't have photos yet, I'll design around type/real UI or mark clean slots to fill later.)
> 4. **The feel (2–3 everyday words):** e.g., *"calm and sharp"*, *"warm and friendly"*, *"dense like a pro tool"*, *"bold and punchy"*—plus any brand color or logo you already have.

Never ask for CSS values, font names, or design jargon. If the user says *"I don't know, you decide"* or *"go ahead"*, pick smart defaults, state your assumptions in 2 lines, and proceed.

---

## 2. Choose the Surface Mode

Pick the mode from **this specific surface**, not the overall company:

### A. Marketing (`marketing`) — Landing pages, pricing, product launches
- **Goal:** Visitor understands the offer and acts within seconds.
- **First screen (`1280×800`):** Headline (≤ 7 words / ~50 chars), 1 plain sentence (≤ 12 words), primary action, and primary visual/product proof—all visible without scrolling.
- **Word budget:** ~80 visible words per screen height (~400–450 words total for a landing page). Fullness comes from scale, structure, and real visuals—never filler paragraphs.
- **Job Anatomy (refuse the generic SaaS template):** Build sections around what the visitor actually came to do:
  - *Software / API / Dev tool (`sign up` / `try`):* Working product view or install command in hero → named capabilities shown as real screens/examples → code/integration → real pricing → FAQ → repeat primary action. Never end with an unasked newsletter box.
  - *Book / Local Venue / Restaurant (`book` / `visit`):* Room/food photo or today's hours + booking action in nav & hero → menu/schedule → location/hours → repeat booking.
  - *Commerce (`buy`):* Product + price + options up front → product in use → craft/specs → shipping/guarantee → repeat offer.
  - *Newsletter / Event (`subscribe` / `attend`):* Sample issue or date/place/lineup up front → archive/schedule → subscribe/ticket action.
  - *Studio / Portfolio (`hire`):* Work index first (name, client, year) → short capability list → plain contact.
- **Section variety:** Alternate layout mass and surface rungs (whitespace, hairline, tinted well, full-width visual/table). Never repeat 3 equal icon-above-text cards down the page.

### B. App (`app`) — Dashboards, SaaS tools, editors, settings, native mobile apps
- **Goal:** Visitor finishes their task quickly and reliably every day.
- **Chrome stays quiet:** Neutral surfaces (`Graphite` or native system surfaces) prevent eye fatigue during long sessions; reserve color for the primary action, active selection, semantic status, and 1–2 focal data moments.
- **World boundary:** A starter world lends **palette, typography, density, and one signature detail**—never weird navigation, marketing heroes, or costume controls.
- **Content first:** Open directly on what the user came to work on (their orders, tasks, messages, queue)—not *"Welcome back!"* above 3 generic stat cards.
- **Density fits frequency:** Daily pro tools should be scannable and crisp (32–40px desktop controls with 44px touch hit-targets; dense tables over stacks of cards).
- **Mandatory data states:** Every async region designs `loading` (shape-matched skeleton), `empty` (what belongs here + 1 action), `error` (plain cause + Retry), and `full`.
- **URL & undo discipline (web):** Filters, tabs, and pagination live in the URL; destructive actions support Undo or explicit confirmation.

### C. Docs (`docs`) — Guides, articles, changelogs, knowledge bases
- **Goal:** Effortless reading and fast finding.
- Body text 16–18px, measure 60–75ch, line-height 1.6–1.75, clear heading hierarchy (more space above headings than below), sticky TOC on desktop, clean code blocks with copy buttons.

### D. Showcase (`showcase`) — Portfolios, galleries, case studies
- **Goal:** The work itself speaks immediately from viewport one.
- Let full-bleed or generously scaled artifacts lead; keep nav, captions, and metadata minimal and quiet.

### E. Component (`component`) — Single control, form, modal, card, table
- Skip page layout, hero, and footer.
- Build the component using semantic tokens + **all 8 interactive states** (`default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `error`, `success`) and include a simple preview showing every state when appropriate.

---

## 3. Lock the Direction Before Writing Code

1. **Check for an existing brand:** If `.idnd/project.md` or existing code has a real brand (logo, intentional color, font system), inherit it—do not invent a replacement unless the user asked for a full redesign.
2. **Choose a visual world:**
   - If the user doesn't have a look yet, run:
     ```bash
     node <skill-dir>/scripts/world.mjs deal --mode <mode> [--log .idnd/log.json]
     ```
   - Review the 3 dealt starter worlds (see [worlds.md](worlds.md)), pick the best fit (or present the 3 plain-English options if the user wants to pick), or derive a bespoke world if the user asked for `custom`.
3. **Present a 6-line Direction block** (zero jargon) and wait for confirmation (skip waiting if user said *"go ahead"*):

```markdown
**Direction (`idnd`)**
- **Mode & World:** Marketing · Swiss Grid (crisp off-white ground, black ink, one signal-red accent)
- **What users do first:** See live invoice status and click "Create invoice" without scrolling
- **One bright moment:** A working, realistic invoice preview right in the hero—everything around it stays quiet
- **What we're avoiding:** Generic dark SaaS hero, 3-card feature row, fake "10,000+ teams" badges
- **Real material:** Your product name and pricing; no customer logos/quotes (left out cleanly)
- **Platform:** Web (React + Tailwind)
```

---

## 4. Build Order (First Viewport First)

1. **Write tokens first:** Create or update semantic CSS `:root` variables, Tailwind theme tokens, or native theme roles (`craft-tokens.md`) before styling components.
2. **Build the first screen first:** On `marketing`/`showcase`, build navigation + hero and verify it looks sharp and fits `1280×800` before building lower sections. On `app`, build the shell + primary working view + its states before secondary panels.
3. **Show the real thing, never filler:**
   - Software: build a realistic interactive or static preview of the actual product with plausible domain data (clearly labeled as sample data where needed).
   - Physical business/place: use user-supplied photos or honest, cleanly sized slots; never draw clip-art SVGs of loaves, plants, or people to fake photography.
   - Missing facts (address, phone, launch date): use an explicit subtle placeholder slot (max 2 per page) and list them in the **Material Ask** at the end.
4. **Verify:**
   - Run `node <skill-dir>/scripts/check.mjs <files> --json` and fix all Floor findings (fix or waive Reflex findings).
   - Inspect rendered screens if browser/simulator is available.
   - Run a fresh-context review ([reviewer.md](reviewer.md)) if subagents are available.
   - Log the build for future anti-repetition:
     ```bash
     node <skill-dir>/scripts/world.mjs log --world <slug> --mode <mode> --summary "<short title>" --log .idnd/log.json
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
