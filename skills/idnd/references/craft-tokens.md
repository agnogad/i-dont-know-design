# Craft Tokens & Concrete Numbers

Load this file immediately before editing UI. When a project already has a coherent token system, keep its names and fix how they are used.

---

## 1. Spacing Scale (4px Base)

Use consistent steps: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128` (px).
- **Proximity shows grouping:** Space *inside* a group (4–12px) must be clearly smaller than space *between* groups (20–32px). Put **more space above a heading than below it** (e.g., 24–32px above, 8–12px below).
- **Same thing, same size:** Sibling rows share one height and gap; sibling cards share one padding (compact panels 16px, cards 20–24px, page edges 24–32px).
- **Landing sections:** 80–128px between major bands; vary divider treatments across seams.
- **App navigation:** Sidebar 240–280px wide, rows 32–36px tall, 2–4px gap, fixed icon box width so labels line up cleanly.

---

## 2. Color & The Surface Ladder

- **OKLCH for custom palettes:** Tint neutrals subtly (`chroma 0.004–0.015`) toward your world's hue rather than using pure `#000`/`#fff` everywhere.
- **3 text roles only:** `primary`, `secondary`, `muted` (keep muted near ≥ 4.5:1 for captions/meta). Never put gray text directly on a saturated colored background—use a tinted ink derived from that surface.
- **Accent discipline:** Under the default `Restrained` posture, keep accent under ~5% of the viewport (primary CTA, active selection, focus ring, one key data series). Always pair `--color-accent` with `--color-accent-ink` (≥ 4.5:1).
- **App vs. Marketing tinting:** Keep app/dashboard grounds mostly neutral so users can work for hours without eye fatigue; marketing pages can commit more surface color.
- **The Surface Ladder** (climb *different* rungs at different seams—don't put every group in a card):
  1. **Whitespace** (default—often all you need)
  2. **Hairline** (`1px` at 8–12% primary ink opacity)
  3. **Tinted well** (subtle surface step, no border)
  4. **Card** (border *or* subtle neutral shadow, **never both**, and **never a card inside a card**)
- **Dark mode is designed, not inverted:** Lift surfaces by subtle lightness steps + hairlines (optional `inset 0 1px 0 oklch(100% 0 0 / 0.08)` top edge) instead of heavy drop shadows.

---

## 3. Typography

- **Max 2 font families** (display + body, or 1 strong family for both), plus optional monospace strictly for code, measurements, or tabular figures.
- **Load every declared webfont:** Never write a non-system font name (`Archivo`, `Geist`, `Sora`, `Barlow Condensed`, `Bricolage Grotesque`, `Source Serif 4`, `Figtree`, etc.) in CSS without loading it via `<link>`, `@import`, `@font-face`, or a font package. Silent fallback to Linux/system default fonts makes crafted type look broken.
- **2–3 weights total:** Pair clear contrasts (e.g., `400` + `500/600` for product UI; `400` + `700` for bold display). Hierarchy comes from **size + color + spacing** first.
- **Sizes & readability:**
  - Body: `16px` minimum (`14–15px` acceptable inside dense desktop app UI, never below `12px` for meta, inputs ≥ `16px` on mobile to prevent iOS auto-zoom).
  - Body line-height: `1.5–1.65` (docs: `1.6–1.75`); measure: `45–75ch`.
  - Display headings: `line-height 1.02–1.15`, slight negative tracking (`-0.02em` to `-0.03em`) only at large sizes (`≥ 40px`). Never negative tracking on small text. Keep wide display faces from wrapping onto 4+ awkward one-word lines—lock deliberate 2–3 line hero breaks on desktop (`md:whitespace-nowrap` on line spans) and let them wrap freely below `768px`. Emphasize `1–3` contrast words in headlines via `--color-ink-muted` or an italic serif display pair rather than rainbow gradients or heavy bold blocks.
  - Labels, table heads, nav links, tags: **sentence case**, body face, a step smaller, untracked (no `UPPERCASE` with wide `tracking-widest` eyebrows and no `A · B · C` middle-dot eyebrow chains).
- **Essential CSS type rules:** `font-display: swap`, `font-synthesis: none`, `font-variant-numeric: tabular-nums` on numbers, `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.
- **Opening a section without an eyebrow:** Use generous air above, a self-announcing heading (subject in first 2 words), a subtle hairline, a paper-color band shift, a real `<ol>` counter, or a caption below the visual.

---

## 4. Copy & Honesty

- Write like the product owner speaking plainly across a table.
- **Headlines:** Name what the product does and for whom (must fail to fit a competitor if you swap the name). ≤ 7 words on marketing heroes. Run the **swap test** on every heading: substitute a competitor's name; any line that still reads true says nothing about this product—rewrite it from the fact sheet.
- **Watch the over-correction:** banning hype breeds "honest / calm / quiet" as filler; banning "not X but Y" breeds "rather than"; demanding specificity breeds invented numbers; demanding variety breeds one huge and one tiny section on every page. Check for the substitute tell, not just the banned word.
- **Buttons:** Verb + object (`Save invoice`, `Export CSV`, `Book table`)—never vague `Submit` or `Click here`.
- **Errors:** State what failed + what to do next (`Couldn't load projects — check your connection and try again`). Never `Oops!` or exclamation marks.
- **Changes & stats:** Always include a comparison (`+12% vs last month`). Never invent metrics, testimonials, or `"Trusted by 10,000+ teams"`.
- **Ban filler:** No `"Welcome back, Name! 👋"`, no `"Supercharge / Seamless / Unlock / Revolutionary"`, no trailing periods on headings/buttons/short labels.

---

## 5. Radii, Charts, Controls & Browser Surfaces

- **Concentric nested radii:** `inner radius = outer radius - padding` (min `4px`). Example: `16px` card with `8px` padding → `8px` inner items. Not everything should be a pill (`9999px`).
- **Controls:** Marketing buttons `44–52px` tall; desktop app controls `32–40px` (with `44px` touch hit area on coarse pointers). Match input height to its adjacent button. Keep border width constant across states (`outline` for focus, never border-width jumps).
- **Stat cards & charts:**
  - Stat cards show only **label + figure + comparative delta** (no decorative sparklines/mini-bars).
  - One primary chart clearly larger (≥ 2/3 width); secondary data as a narrow list or table, never two identical charts side-by-side.
  - One highlight accent per chart; other bars/series sit in neutral steps. No rainbow bars.
- **Theme browser surfaces (web):** Set `::selection`, `caret-color`, `accent-color`, and `scrollbar-color` from your palette tokens—the cheapest signal that a page was crafted rather than assembled. Also theme focus rings and underline offset.
- **Page invariants (check these before shipping):** one filled primary button style per screen; one container width; one column gap below the hero; one radius per nesting level; at most one centered heading group for every left-aligned one; **2–3 vertical anchor lines** for the left x-origin of headings and body blocks (5–6 is a defect).
- **Space groups first, background shapes second, separator lines last**—and only where space alone cannot carry the structure. Reach for a hairline after you have tried space.

---

## 6. Motion

- **One ease-out curve** for arrivals/UI (`cubic-bezier(0.22, 1, 0.36, 1)`).
- **Durations:** Micro feedback `120–160ms` (hover, press, toggle), medium `180–240ms` (menus, popovers), entrances `300–420ms`.
- **Properties:** Animate only `transform`, `opacity`, `color`, `background-color`, `border-color`. Never `transition: all`, never layout properties (`width`, `height`, `top`, `left`).
- **Restraint:** Zero infinite loops except real loaders/live indicators. Zero parallax or card `hover:scale`. Always respect `@media (prefers-reduced-motion: reduce)` and keep content visible if JS fails. **Never animate a keyboard-initiated action.**
- **Choose motion by what the element does, not by the nearest number:** enter → ease-out, morph → ease-in-out, hover → ease, loop → linear. Closes are shorter and quieter than opens (e.g. open 250ms → close 150ms; panel 400ms → 350ms). Symmetric exceptions (page slide, tabs, accordion) must not be split into unequal halves. Never bounce a close, never delay a hover-out, total stagger under 300ms, never `scale(0)` (use `0.95–0.97`). If no clear match exists, show no animation rather than guessing. For ready Vanilla CSS and React `motion` choreography recipes (readable first-paint arrival, single-signature budget by mode, sliding tab pill, swap/disclosure), see [references/motion.md](motion.md).

---

## 7. RTL & Multilingual Essentials

When building Arabic, Persian, Urdu, or Hebrew interfaces (`dir="rtl"` + `lang`):
- Use **CSS logical properties everywhere** (`margin-inline-start`, `padding-inline-end`, `text-align: start`; Tailwind `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`). Never flip whole containers with `scaleX(-1)`.
- Mirror **directional icons only** (back/next arrows, chevrons, send, indent); never mirror clocks, play/pause, search, checkmarks, or logos.
- Isolate mixed LTR text and signed numbers with `<bdi>` / `<bdi dir="ltr">` (so `+12%` doesn't flip to `12%+`); keep email/URL/phone inputs `dir="ltr"` with `text-align: end`.
- **Arabic typography:** Always `letter-spacing: 0` (tracking breaks connected letters), no uppercase/italic, slightly larger body (`15–17px`), taller line-height (`1.6–1.8` body, `1.3–1.4` headings), and one consistent digit system via `Intl.NumberFormat`.
