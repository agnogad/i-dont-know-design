# Motion Choreography & Recipes (`web`)

Load this file alongside [craft-tokens.md](craft-tokens.md) when a build or fix uses hero entrances, scroll reveals, tab highlights, or interactive transitions. Motion exists to clarify state and reading order—never to perform over slow or broken structure.

---

## 1. Budget by Surface Mode

Pick **at most one** signature kinetic moment per page (never stack 4 effects at once):

| Mode | Allowed Budget | Default Choreography | Forbidden |
|---|---|---|---|
| `app`, `docs` | **Light** (`120–240ms`) | Instant first paint; micro feedback, sliding tab indicator, fast panel/dialog fade | Hero entrance staggers that delay daily tasks, parallax, continuous motion |
| `marketing` | **Light–Medium** (`≤ 1.2s` total entrance) | Quiet 1–2 beat first-screen arrival (headline + primary CTA) + single viewport reveal pass | Infinite floating blobs, pulsing status dots, gradient shimmer, competing loops |
| `showcase` | **Medium** (1 focal motion moment) | Font-gated masked headline reveal or scroll-linked opacity/crop settle | 400vh pinned scroll theatre hiding the primary action |

---

## 2. Four Non-Negotiable Rules

1. **Visible rest state:** Elements must remain visible if JavaScript fails or runs late. Use `animation-fill-mode: both` cleanly, or only enhance items that start visible. Never leave cards permanently stuck at `opacity: 0`.
2. **First-paint readability first (never blank at `t = 0`):** Never pause an `opacity: 0` hero animation behind `document.fonts.ready` or JS initialization—slow font loads, headless captures, or failed scripts will show an empty screen. Keep first-screen copy immediately visible (`opacity: 1`); use subtle `translateY(8px -> 0)` settle or animate *secondary* reveal/interactive state transitions cleanly.
3. **Only composite-safe properties:** Animate `transform`, `opacity`, `color`, `background-color`, `border-color`. **Never** `transition: all`, `width`, `height`, `top`, `left`, or layout springs on large containers.
4. **Reduced motion always wins:** Drop movement/blur in `@media (prefers-reduced-motion: reduce)` and wrap React apps in `<MotionConfig reducedMotion="user">`.

---

## 3. Tested Patterns (Vanilla CSS + React `motion`)

### Pattern A — Immediate Readable Arrival (Vanilla)
Ordered reading entrance without hiding first paint (`opacity: 1` preserved from frame zero; subtle `8px` settle completes in `< 450ms`, and `ShowSwap` / tabs handle rich `opacity` transitions):

```css
:root {
  --ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes idndSettleUp {
  from { transform: translateY(8px); }
  to { transform: none; }
}

@keyframes idndNavSettle {
  from { transform: translateY(-6px); }
  to { transform: none; }
}

.anim-nav { animation: idndNavSettle 320ms var(--ease-out-quint) 0ms both; }
.anim-rise { animation: idndSettleUp 420ms var(--ease-out-quint) var(--d, 0ms) both; }

@media (prefers-reduced-motion: reduce) {
  .anim-nav, .anim-rise { animation: none !important; }
}
```

### Pattern B — Viewport Section Reveal (Vanilla + React)
Only reveal once (`unobserve` / `once: true`) with modest distance (`16px`), never hiding content above the fold:

```js
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}
```

```tsx
<motion.section
  initial={{ opacity: 0, y: 16 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-80px" }}
  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
>
  {children}
</motion.section>
```

### Pattern C — Shared Active Tab Highlight (React `motion` + Radix Tabs)
Use `layoutId` inside a `<MotionConfig reducedMotion="user">` tree for segmented selectors/tabs without `transition: all`:

```tsx
export function SlidingTabPill({ layoutId }: { layoutId: string }) {
  return (
    <motion.span
      layoutId={layoutId}
      aria-hidden="true"
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 rounded-[4px] border border-[var(--color-accent)]/55 bg-[var(--color-surface-raised)]"
    />
  );
}
```

### Pattern D — Quiet Channel / Disclosure Swap (React `motion`)
Crossfade + subtle `4px` shift (`160ms`). Avoid animating layout `height: auto` on accordions when instant height + fade reads cleaner:

```tsx
<AnimatePresence mode="wait" initial={false}>
  <motion.div
    key={swapKey}
    initial={{ opacity: 0, y: 4 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4 }}
    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
</AnimatePresence>
```

### Pattern E — Directional Link Underline & Tactile Control Press (CSS)
Use `transform-origin: inline-start` (RTL-safe) on hover links and `:active` feedback strictly on controls—never `hover:scale` on cards:

```css
.link-underline {
  position: relative;
}
.link-underline::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  bottom: 2px;
  height: 1px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: inline-start;
  transition: transform 200ms var(--ease-out-quint);
}
@media (hover: hover) and (pointer: fine) {
  .link-underline:hover::after { transform: scaleX(1); }
}
```
