# Floor, Reflexes, Finish & Diagnostic Scoring

Used by `check` (read-only audit) and as the verification rulebook for `build` and `fix`.

---

## 1. The Three Constraint Tiers

Every rule belongs to one of three tiers so the agent stays strict where users get hurt and flexible where real brands differ:

- **Floor (`FAIL` — never waivable):** Correctness, accessibility, truthfulness, native ergonomics, and unambiguous slop bans. Nothing ships with an open Floor failure.
- **Reflex (`REFLEX` — waivable on the record):** Defaults language models fall into that occasionally have a real product or brand reason. Fix it, or record a waiver with a concrete reason in `.idnd/project.md` (under `## Accepted`) or an inline `idnd-ignore <rule-id>` comment. If the same reflex is waived across 3 projects/screens, it is a brand rule—record it in `.idnd/project.md`.
- **Finish (`FINISH` — non-blocking craft):** Last-2% details that separate "fine" from "feels professionally built." Apply whenever practical; never invent busywork over them.

---

## 2. Gate Reference

Rule IDs in brackets `[rule-id]` are checked automatically by `node <skill-dir>/scripts/check.mjs`. Rules without an ID require visual/code judgment.

### Floor (Never Waivable)
- **Accessibility & Input:**
  - Real `<button>` for actions and `<a href>` for navigation—no clickable `<div>`/`<span>` `[clickable-div]`.
  - Visible instant `:focus-visible` ring (≥ 3:1 contrast); never strip `outline` without replacement `[focus-removed]`.
  - Never disable browser pinch-zoom (`user-scalable=no`, `maximum-scale=1`) `[zoom-disabled]`.
  - Real labels on every form field—placeholders are not labels `[placeholder-label]`.
  - Alt text on content images (`alt=""` for decorative) `[img-no-alt]`.
  - Contrast ≥ 4.5:1 for body text, ≥ 3:1 for large text, icons, focus rings, and input borders in both light and dark.
  - Mobile touch targets ≥ 44pt (iOS) / 48dp (Android); primary web touch targets ≥ 44px.
  - Text respects user size settings (Dynamic Type / `sp` / browser 200% zoom) without clipping `[fixed-text-size]`.
  - Mobile content clears notch, Dynamic Island, home indicator, status bar, and keyboard `[safe-area-off]` `[keyboard-cover]`.
  - Native system back gesture / predictive back preserved `[back-gesture]`.
- **Motion & Layout Stability:**
  - Never `transition: all` `[transition-all]` or animating `width`, `height`, `top`, `left`.
  - `prefers-reduced-motion: reduce` fallback on animations `[reduced-motion]`; content visible without JS.
  - No horizontal scroll from 320px to 1920px; use `overflow-x: clip` (never `100vw`).
  - Clean `1280×800` fold framing: never leave the next section's heading sliced in half at the bottom edge of the viewport, and never let a fixed bottom bar cover headings or controls behind it.
  - Image-bearing CSS Grid tracks use `minmax(0, 1fr)`; display headings carry `overflow-wrap: break-word; min-width: 0`.
- **Truthfulness & Honesty:**
  - Zero invented metrics, customer counts, testimonials, ratings, or logo walls `[unverified-claim]` `[invented-stat]`.
  - Never leak debug or compliance chrome (`Preview state`, `Sample view`, `Sample timetable`, `Demo mode`) into the product UI `[debug-chrome-leak]`. Keep illustrative-data notes quietly in the footer or closing summary.
  - Never show a failed network/API load as an empty state ("No items yet" when the fetch errored).
  - Unwired forms never print fake success ("Sent!", "You're on the list!").
- **Tokens & Complete States:**
  - Declare colors, fonts, and spacing in semantic tokens (`:root`, Tailwind theme, or native theme roles); no stray hardcoded hex/font literals scattered across components.
  - Never declare a webfont in CSS without loading it (`<link>`, `@import`, `@font-face`, or font package) `[unloaded-font]`.
  - Ship complete interactive states (`hover`/`pressed`, `:focus-visible`, `disabled`, `loading`, `error`) and data states (`loading`, `empty`, `error`, `offline`, `full`) wired to real interactions (search, filter, retry)—never show contradictory state banners simultaneously.
- **Hard Slop Bans:**
  - No purple-blue or violet-pink gradients (unless explicitly recorded as real brand) `[slop-gradient]`.
  - No gradient-filled text `[gradient-text]`.
  - No card inside a card `[nested-cards]`.
  - No emoji standing in for UI icons `[emoji-icon]`.
  - No hand-drawn fake browser bars (macOS traffic-light dots + fake URL pill).
  - No unhelpful `"Oops! Something went wrong"` errors without cause and next step `[oops-error]`.

### Reflex (Fix or Waive on the Record)
- Leftover starter-template theme colors (`Colors.deepPurple`, `Purple40`, `Purple80`) `[template-theme]`, or raw untouched framework swatches (e.g., default Tailwind `indigo-500`/`slate-900`) used without brand intent.
- Colored glow shadows / neon halos / blurred aurora blobs behind text `[glow-shadow]`.
- Glass/blur stacked across content surfaces instead of bars/sheets `[glass-everywhere]`.
- Sparkle icons (`✨`) standing in for meaning or hijacking primary toolbar slots `[sparkle-icon]`.
- Decorative colored dots next to labels that carry no real status `[status-dot]`.
- Small tracked-caps eyebrow labels above headings or cards `[tracked-caps-label]`.
- Icons trapped inside tinted rounded squares on every row/card `[icon-tile]`.
- Hamburger menus hiding 3–5 top-level mobile destinations `[drawer-nav]`.
- Hover-only controls in touch/mobile apps `[hover-only]`.
- Cards scaling up on hover `[hover-scale]` or non-loading elements pulsing forever `[decorative-pulse]`.
- Marketing hype copy (`supercharge`, `seamless`, `unlock`, `revolutionize`, `game-changing`) `[buzzword-copy]`, greeting headers (`Welcome back!`) `[welcome-back]`, vague button labels (`Submit`, `Click here`) `[vague-button]`.
- Unvirtualized lists mapping items inside plain scroll containers `[unvirtualized-list]`.
- Saturated default fonts chosen without intent (Inter-as-display, Playfair Display, Fraunces, Space Grotesk, Poppins) or monospace used as costume on non-code labels.
- One italic or accent-colored word inside a roman heading; middle-dot meta strings (`A · B · C`) `[middle-dot-meta]`; arrows glued to button text (`Learn more →`).

### Finish (Last-2% Craft)
- Theme browser surfaces from your palette: `::selection`, `caret-color`, `accent-color`, `scrollbar-color`.
- `tabular-nums` on numbers that align or compare; consistent currency/decimal format across the screen.
- `text-wrap: balance` on headings and `text-wrap: pretty` on body prose.
- Concentric nested radii (`inner = outer - padding`, minimum 4px).
- Single primary filled button style per screen; secondary buttons clearly quieter.
- Curly quotes (`“”`), true ellipses (`…`), real `lang`/`<title>`/meta description, no skipped heading levels, no orphan single item on the last row of a grid.
- One named icon library at one size and stroke, optically aligned to the text; no mixing emoji or character icons into it.
- 2–3 vertical anchor lines for the left origin of headings and body blocks; no more centered heading groups than left-aligned ones.
- Undo (with a visible, timed confirmation) instead of a dialog for reversible actions; a dialog guarding an undoable action is a finding.
- One plausible worst-case fixture checked at 320px and 200% zoom; skeleton shapes matched to the final layout rather than a spinner.
- A 3-second first-screen test and a squint test at 480px: can a stranger name the category and the first thing they see?

---

## 3. Running `check` (Read-Only Diagnostic Flow)

1. **Read `.idnd/project.md`** if present (never re-flag accepted brand decisions).
2. **Identify stack & scope:** Focus on the named screen/page, or the primary entry screen + core task screen. Do not sweep the entire repo unasked.
3. **Walk the UI as 3 real people *before* running the linter** (so rules don't anchor your judgment):
   - **First-time user:** Is it clear what this is, what to do first, and what each control does?
   - **Returning user in a hurry:** One thumb on mobile or keyboard-only (`Tab`/`Enter`/`Esc`) on web—how many taps/clicks to finish the main task?
   - **Accessibility & stress user:** Largest font size / 200% browser zoom, dark mode, slow/failed network—what clips, vanishes, or lies?
4. **Run the deterministic detector:**
   ```bash
   node <skill-dir>/scripts/check.mjs <target-paths> --json
   ```
   Verify every hit in context—**a hit is evidence, not automatically a finding**, and **zero hits does not mean the UI is good**.
5. **Inspect rendered screens when possible** (Playwright/browser or iOS Simulator/Android Emulator). If you reviewed from code only, prefix `Native fit`, `States`, and `Access` scores with `~` (estimated) and list visual inspection under **Not checked**.
6. **Score 6 dimensions (0–4 each, total `/24`):**

| Dimension | What it measures | 0 | 4 |
|---|---|---|---|
| **Task path** | Can users finish the core job fast without popups, moved buttons, or hunting? | Core task blocked/buried | Direct, reachable, uninterrupted |
| **Truth** | Are numbers, labels, claims, and error/empty states honest? | Fake stats or errors shown as empty | Every figure and state is real |
| **Native fit** | Feels native to Web (real links/buttons/URLs/back) or iOS/Android (tabs/sheets/gestures)? | Website-in-a-phone or web-breaking divs | Fluent platform user trusts every screen |
| **States** | Loading, empty, error, offline, hover/pressed, focus, disabled, keyboard | Happy path only | Every reachable state designed |
| **Access** | Contrast, targets, scaling/200% zoom, screen reader labels & focus order | Unusable with keyboard or large text | Cleanly labeled, ordered, scalable |
| **Specificity** | Looks made for *this* product (passes Cover-the-Logo test, avoids old & new AI defaults)? | Generic old or new AI template | Unmistakably belongs to this product |

**Bands:** `21–24 Great` · `16–20 Solid (targeted fixes)` · `11–15 Needs work` · `0–10 Critical (fix task path & floor first)`.
Performance is **never scored from static code**—always include a dedicated `Performance: Not profiled` line unless measured on a real build/device.

---

## 4. Report Output Format (`check`)

```text
idnd Check Report
Summary: <one plain-English sentence naming the single most important issue>
Stack & Mode: <framework, platform, surface mode>
Reviewed: <files/screens and whether live-rendered or code-only>
Score: <total>/24 (<band>) — Task path <n> · Truth <n> · Native fit <n> · States <n> · Access <n> · Specificity <n>
Performance: Not profiled (or measured device/tool numbers)

Critical (blocks users or breaks Floor)
- <file:line> <what is wrong and who it hurts> -> <concrete fix>

Noticeable (hurts clarity or reads as AI-generated)
- <file:line> <what is wrong> -> <concrete fix>

Minor (polish, max 6 items)
- <file:line> <what is wrong> -> <concrete fix>

Ask First (changes navigation, brand, or familiar controls)
- <file:line> <proposed change and why it needs user approval>

What's Already Working
- <2–3 specific things to keep>

Not Checked
- <honest list: e.g., runtime performance, live browser rendering, real-device gestures>
```

Keep the report direct and actionable. Never invent problems on a healthy screen—if it scores 21+, say it is healthy and keep the list short.

---

## 5. Pre-Emit Critique (Score the Plan Before Code)

Use this on `build` before writing CSS, and on `fix` before committing to a Heavy redesign. Score each axis 1–5 with one line of evidence. **Any axis under 3 forces a revision before code**; note the revision in one line (not a user-facing report).

| Axis | 1 | 5 |
|---|---|---|
| **P**hilosophy | No point of view; category default | One clear idea the whole page defends |
| **H**ierarchy | Everything competes; first read unclear | One unambiguous first read, then a deliberate second |
| **E**xecution | Real material missing; magic implied | Every element can be built from supplied material |
| **S**pecificity | Passes cover test; competitor could ship it | Unmistakably this product; swap test fails for a rival |
| **R**estraint | Many bright moments, decoration everywhere | One bright moment; chrome quiet and earns its place |
| **V**ariety | Every section the same structure | Adjacent sections differ; the rhythm is intentional |

Score **concept before craft**: if the concept is 2/5, no amount of polish lifts the result. A page whose product name can be swapped out is capped at 6/10 on a publication veto, no matter how clean the CSS is.

---

## 6. Escalation Triggers & Evidence Bar

These are **HIGH on sight**, independent of the linter's hit count. One is enough to block approval:

- No accessible name on an interactive control, or no visible focus indicator.
- A control reachable by pointer but not by keyboard, or a keyboard-only action with no visible result.
- Content clipped at 320px, at 200% zoom, or with largest text; a sticky bar covering a focused input.
- Meaning carried by color alone; a destructive action without undo or confirmation.
- An error with no recovery path; a truncated value with no way to see the whole thing.
- A failed request shown as an empty state, or an unwired form claiming success.

**Evidence bar:** every finding cites `file:line` plus the current implementation. Source-only review cannot support a *visual* claim—mark it `Not verified`, not a finding. Report printed tool output verbatim in the summary. `SKIPPED` is not a pass. Prefer the first rung of the fix-cost ladder that works: **Delete → use the platform element → reuse a project token → correct the value → add a new token or wrapper**. If the fix adds code where deletion would do, that addition is itself a finding.

Cap findings at 15 in one table ranked by severity and reach; consolidate one root cause into one row; end with a verdict of `Block` or `Approve`. Include a short **What works** section even on a failing review.
