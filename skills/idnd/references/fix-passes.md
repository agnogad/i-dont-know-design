# Fixing & Unslopping Existing UI (`fix`)

Load this file when improving, polishing, redesigning, or removing AI-generated slop from an existing web or mobile interface.

---

## 1. Triage First: Decide How Much to Change

Inspect the code (and live screenshots when available), run `node <skill-dir>/scripts/check.mjs <targets> --json`, and call the severity honestly before editing:

| Severity | Signals | What to Do |
|---|---|---|
| **Heavy** | Generated tells across color, type, icons, copy, and layout—or major task-path / truthfulness failures (score ≤ 15/24) | Propose a 5-line Direction, pause for approval (unless told *"go ahead"*), then fix tokens → shared components → 8 ordered passes. |
| **Light** | Mostly well-designed with a handful of tells or polish gaps (score 16–20/24) | **Polish mode:** Fix only the findings. Keep the existing brand palette, typography, and layout. Put bigger visual ideas in the closing summary as optional suggestions. |
| **Healthy** | Clean, specific to the product, smooth task flow (score 21–24/24) | **Stop and say so plainly.** Offer at most 2–3 tiny refinements with exact values and apply them only if asked. Never change a good screen just to look busy. |

---

## 2. First Decide: Refinement, Extension, or Overhaul

Before the direction, name the operation—it decides how much you are allowed to change:

- **Refinement** keeps the incumbent identity, behavior, copy, and everything outside scope. Ask before replacing factual copy or adding claims.
- **Extension** adds a new surface to an existing system: inherit its tokens, names, and motion; introduce exactly one new idea.
- **Overhaul** replaces the visual world while keeping product truth, content, function, native affordances, and constraints. Treat the old look as evidence and anti-reference. Audit what must be **preserved / improved / removed** first.

Never split the difference into polish on a look you have already decided to discard. If the shape is wrong, change the shape; if the brief is pinned, the brief wins over any pattern warning.

## 3. Five-Line Direction (Required for Heavy Cases)

Write 5 plain-English lines derived from what the product actually does—and confirm before editing:

- **Product:** What it does and for whom in one plain sentence.
- **Use scene:** Where and how people use it (one-handed on a train, at a desk for 6 hours, quick first visit). Sets density, target sizes, and contrast.
- **Character:** 2–3 concrete everyday words (e.g., *"calm, exact, slightly warm"*). **Banned words:** *clean, modern, sleek, minimal, premium* (they describe every template).
- **One bright moment:** The 1–2 content areas that earn color and visual craft (the key chart, the photo, the live status, the primary preview). Everything else stays quiet.
- **Signature detail:** One small repeatable detail unique to this product (e.g., keyboard keycaps, route line, monospace timestamps). One detail, not five.

If the product already has a real brand (real logo, brand color, intentional font), build around it. A default purple-blue gradient or sparkle tile is slop unless the user explicitly declares it as their brand.

---

## 4. Refuse the "New Tasteful AI Default"

The #1 mistake when fixing purple AI slop is turning it into the **calm white AI default**—cleaner, yet instantly recognizable as AI-generated. Watch for and refuse:

- Pure white/zinc ground with *every* group wrapped in a `rounded-lg border shadow-sm` card
- One timid blue or flat black accent with no meaningful color hierarchy
- An icon sitting inside a tinted rounded square on every row or feature block `[icon-tile]`
- Decorative colored dots beside labels that aren't real live statuses `[status-dot]`
- Small uppercase tracked headers like `OVERVIEW`, `QUICK ACTIONS`, `RECENT ACTIVITY` `[tracked-caps-label]`
- Gray subtitle repeating the heading right underneath it
- A row of 3 KPI stat boxes at the top of every app screen above the actual work
- **The Cover-the-Logo Test:** Cover the product name and logo. Could this screen belong equally well to a banking app, a fitness tracker, and a to-do list? If yes, push the product's own content, nouns, and bright moment harder.

---

## 5. Fix at the Source, Then Run the 8 Ordered Passes

**Fix order across files:**
1. **Tokens** (color roles, spacing scale, type scale, radii, motion)
2. **Shared components** (buttons, inputs, list rows, cards, empty/error states)
3. **Target screens** (Critical → Noticeable → Minor; hold **Ask First** items until approved)

**Pass order on each screen** *(order matters—spacing changes rhythm, copy length decides headline size, motion belongs last)*:

1. **Spacing:** Put margins, padding, and gaps on a 4px scale. Equal siblings share exact height and padding. Space inside a group is clearly smaller than space between groups. Align icons, labels, and right-aligned numbers into clean columns.
2. **Color & Surface Ladder:** One tinted neutral ramp (keep dashboards/apps neutral so prolonged viewing feels calm; landing pages can tint further). Three text roles (primary, secondary, muted). Replace card walls with the **Surface Ladder** (whitespace → hairline → subtle tinted well → card only when truly independent). Strip hue gradients, gradient text, colored glows, and floating blobs.
3. **Icons:** Replace every emoji icon with one consistent line icon library (or native SF Symbols / Material Symbols) at one size and stroke, colored by its text role. Drop icons that add noise.
4. **Copy & Truth:** Replace greetings (`Welcome back!`), exclamation marks, hype (`supercharge`, `seamless`, `unlock`), vague buttons (`Submit`), and `Oops!` errors with plain product nouns, real verbs (`Send invoice`, `Save changes`), comparative deltas (`+12% vs last month`), and actionable error recovery. Remove or flag unverified claims (`10,000+ teams`).
5. **Typography:** Match type to character; 1–2 font families max (+1 mono outlier only for code/data). Clear size/weight hierarchy. Sentence case for labels (no tracked caps). `tabular-nums` for numbers in one consistent format. No negative tracking on small text.
6. **Layout & Native Fit:** Keep existing sections/order and familiar controls unless approved. Put the user's primary content first—reduce chrome and container count. Use platform-native structures (real buttons/links/URLs on web; tabs/sheets/safe areas on mobile). Ensure responsive flow across breakpoints.
7. **Details & Interactive States:** Concentric nested radii (`inner = outer - padding`). Clean stat cards (number + label + comparative delta—no filler sparklines). Chart hierarchy (one main chart with one highlight color; secondary data as narrow list/table). Ensure all interactive states (`hover`/`pressed`, `:focus-visible`, `disabled`) and data states (`loading`, `empty`, `error`, `offline`) exist. Theme browser surfaces (`::selection`, `caret-color`, scrollbar).
8. **Motion:** Remove `transition: all`, `animate-pulse` on non-loading elements, `hover:scale` on cards, bounce springs, and parallax. Keep purposeful transitions (`transform`, `opacity`, `color`, `background-color`, `border-color`) with one ease-out curve and `prefers-reduced-motion` fallback.

---

## 6. Mandatory Self-Check Before Handing Back

Verify each item before closing:
1. **Cover the logo:** Does the fixed screen unmistakably belong to *this* product?
2. **Count the containers:** Did the number of unnecessary boxes, cards, and borders go down?
3. **Count the colors:** Does every accent/status color carry meaning?
4. **Find the main task:** Is the user's primary action still where they expect it (or easier to reach with one thumb / keyboard `Tab`)?
5. **Run the linter again:** `node <skill-dir>/scripts/check.mjs <changed-files> --json` — zero open Floor hits; explain any waived Reflex hit.
6. **Fresh look:** When subagents are available, run [reviewer.md](reviewer.md) on the after screenshots/code in a fresh context (max 1 fix batch).
7. **Teach in plain English:** Close with a before/after summary, a 3–5 bullet **Why it works** list in everyday language, and an honest **Not checked** list.
8. **Capture the correction:** If the user corrected a choice, write it to `.idnd/project.md` as a *class-level* rule (not this one instance), with the reason, date, and their verbatim words. If the rule can be checked mechanically, prefer a lint rule over a sentence. An unrecorded correction will be repeated on the next screen.
