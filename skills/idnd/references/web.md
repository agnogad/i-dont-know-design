# Web Platform Guide

Load this file for web apps, websites, landing pages, docs, and web components (HTML/CSS, Tailwind, React, Next.js, Vue, Nuxt, Svelte, Astro, Angular).

---

## 1. Use Native Web Building Blocks First

Prefer semantic HTML and modern CSS over heavy custom re-implementations:

| Need | Prefer |
|---|---|
| Actions & navigation | `<button type="button|submit">` for actions; `<a href>` for navigation (never clickable `<div>`) |
| Modals & popovers | `<dialog>` (`showModal()`) or accessible library dialog (Radix/Ark/Headless UI); HTML `popover` attribute for lightweight menus |
| Disclosures / FAQs | `<details>` + `<summary>` |
| Form fields | Real `<label htmlFor>` + `<input>` with proper `type`, `autocomplete`, `inputmode`; native `<select>`, radio, checkbox |
| Navigation & state | Real routes/links; keep shareable filters, tabs, search, and pagination in the URL so Back and new-tab work. Mobile drawers/overlays must lock `body` scroll while open and close cleanly on link click, `Escape`, and viewport resize past the desktop breakpoint |
| Layout | CSS Grid with `minmax(0, 1fr)` (never bare `1fr` on image/text tracks that can overflow), Flexbox inside controls, Container Queries for reusable widgets. On asymmetric rail+headline heroes, ensure mobile (`< 900px`) places the `<h1>` before the metadata rail. |
| Overflow & Hidden | `overflow-x: clip` on `html, body` (keeps `position: sticky` working where `hidden` breaks it); never `width: 100vw`. Always include `[hidden] { display: none !important; }` so `.empty-state { display: grid|flex }` never overrides `hidden`. Set `html, body { background: var(--color-paper); color: var(--color-ink); }` as the first base CSS rule so dark worlds never flash white before fonts or scripts finish. |
| Theming | `:root` CSS custom properties + `color-scheme: light dark` + themed `::selection`, `caret-color`, `accent-color`, `scrollbar-color` |

---

## 2. Responsive & Viewport Discipline

Check four widths on every web build or fix:
- **375px (Phone):** Zero horizontal scroll; stacked reading order; primary controls ≥ 44px tall; inputs ≥ 16px font size (prevents iOS Safari zoom); tables either restack rows cleanly or scroll inside a clearly scrollable container without pushing the page wide.
- **768px (Tablet):** Sidebars collapse cleanly or adapt without squeezing content into narrow slivers.
- **1280×800 (Laptop fold) & short viewports (`max-height: 760px`):** On `marketing` and `showcase` pages, headline + 1 sentence + primary action + focal signature all fit without scrolling, and the next section's heading is **never sliced in half** at the bottom of the 800px viewport. On shorter laptops (`max-height: 760px`), tighten hero vertical padding/gap so the bottom CTA never drops below the fold. If a fixed bottom bar exists, keep clear bottom padding and verify nothing behind it is clipped at `1280×800`.
- **1920×1080 (Wide desktop):** Container capped and centered (`max-width: 1280px–1520px` for pages, `1440px–1600px` for apps); gutters grow rather than stretching prose past `75ch` or adding extra grid columns.

Also verify **200% browser zoom** and **keyboard-only navigation** (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`).

---

## 3. Web Anti-Patterns to Catch

- **Component-kit defaultitis (shadcn/Tailwind):** Using untouched zinc/slate + `rounded-lg border shadow-sm` on every block + `Badge` on every row + `text-muted-foreground` subtitle under every title. Component kits are great plumbing—still customize tokens, reduce card count, and let product content lead. For React + Tailwind registry choices (`shadcn/ui`, `Kibo UI`, `Motion Primitives`, `affectUI`, MCP registries) and the mandatory slop-sanitization pipeline, see [references/registries.md](registries.md).
- **Forms that lie:** Placeholders standing in for `<label>`, clearing user input after a validation error, or showing a fake `"Sent!"` toast when no backend endpoint is wired.
- **Image CLS & broken assets:** Missing `width`/`height` or `aspect-ratio` causing layout jumps; `loading="lazy"` on the above-the-fold hero LCP image (use `fetchpriority="high"` instead); unverified external stock hotlinks.
- **Sticky collisions:** Two `position: sticky; top: 0` bars overlapping each other—offset the second by `var(--nav-height)` and maintain a clean z-index scale.
- **Touch-site symptoms (web viewed on a phone):** sticky hover → wrap the effect in `@media (hover: hover) and (pointer: fine)`; blue tap flash → `-webkit-tap-highlight-color: transparent`; wrong viewport height → `100dvh` for apps, `100svh` for heroes; iOS input zoom → inputs at `16px` (never `maximum-scale=1`); laggy tap feedback → `:active` / `pointerdown`; scroll chaining → `overscroll-behavior: none` on the root and `contain` on inner scrollers; notch → `viewport-fit=cover` plus `env()` insets. Apply `user-select: none` only to controls, never a layout root.

**Evidence rule:** a code review can find code facts, not visual facts. If you did not render the page, write `Not verified` for anything visual; never convert an unrun check into a finding or a pass. Report the tool's output verbatim.

---

## 4. Visual Verification (When Browser/Playwright Is Available)

1. Start the dev server (or serve static files on localhost—avoid `file://` for modules/fonts).
2. Capture screenshots at `375`, `1280×800` (and `1280×720` when testing short-laptop folds), and `1920` in light and dark (`colorScheme: 'dark'`), plus reduced motion (`reducedMotion: 'reduce'`). When the build uses entrances or stateful transitions, verify them against [references/motion.md](motion.md).
3. Inspect the rendered images for clipping, contrast, fold fit, overflow, and whether the screen looks genuinely made for this product.
4. **If no browser automation is available in this environment:** do not fake a visual pass. Run `check.mjs`, review CSS/markup carefully, and explicitly list `"Live browser rendering & screenshots"` under **Not checked**.
