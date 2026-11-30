# idnd 1.0 → 1.1: same prompt, fair A/B

**Open this file:** [`comparison.html`](comparison.html) — desktop fold, phone, and full page side by side.

## How it was run

| | `before.html` | `after.html` |
|---|---|---|
| Skill | `skills/idnd` @ `main` (v1.0.0, snapshot) | `skills/idnd` @ `improve/idnd-design` (v1.1.0) |
| Session | Fresh, empty context (subagent) | Fresh, empty context (subagent) |
| Model / harness | OpenCode · `hy4-flash-free` | OpenCode · `hy4-flash-free` |
| Prompt | Shared text below + output path / skill path | Shared text below + output path / skill path |
| Decision | "go ahead — decide and explain" | "go ahead — decide and explain" |
| Linter | **0 Floor · 0 Reflex** | **0 Floor · 0 Reflex** |

Shared prompt (the only differences were the skill directory and the output filename):

> Build a single-file, self-contained HTML landing page for **"Fold & Field"**, a small independent workshop that hand-prints detailed walking maps and city guides for curious locals who prefer paper to apps. The page should make a first-time visitor understand what it is in seconds and want to buy a map. Make it look as good as you can. Inline all CSS. No external assets, no frameworks, no dependencies, no JavaScript required.
>
> Use ONLY the design skill at `<skill-dir>` … do not invent customer counts, testimonials, or logos. Real material available: the product name, two fictional-but-plausible map titles you may choose, paper/printing details, and prices you set. Run the skill's linter, fix findings, report the result.

Screenshots were captured in the same browser at the same viewports: `1280×800`, `375×812`, and full page at `1280`.

## What changed

Honest result: this is **not "bad vs. good" — it is "template-like vs. more product-specific"**. Both pages are clean, accessible, and at 0 findings. The difference is in **composition and specificity**, not slop removal.

1. **Section rhythm.** Old: hero → two equal cards → three equal steps → list + panel → dark CTA. New: a *specimen* hero (sheet number, map name, price, legend, scale bar) → **catalogue rows** rather than cards → an asymmetric close-up section → four steps → ordering table + FAQ → CTA. No two adjacent sections in the new page share the same column structure; this is the direct result of the "vary composition, not vocabulary" rule in 1.1.
2. **Job of the first screen.** In the old page the price appears in the second section; in the new page **£16, folded and posted** sits directly under the button in the first screen. The old page uses a generic eyebrow ("Independent map workshop"); the new one uses real product metadata ("Sheet 01 / The Canal Quarter") instead.
3. **Quiet chrome.** The old nav has three links plus a filled "Shop maps" button, and the hero has two filled/outlined buttons. The new nav has one description plus an underlined text link, and the hero has one filled CTA plus a quiet link. The blue route is the single bright moment.
4. **Language of the headings.** The new section headings carry the product's own nouns: *"Two maps, ready to post"*, *"The map, up close"*, *"Printed in small runs"*, *"Ordering is simple"*. The old ones are more generic: *"Two walks in print"*, *"Drawn on foot, pulled by hand"*, *"Made to be used, not pinned up"*.
5. **Mobile.** Both are clean. In the new page the price and product identity stay above the fold; in the old page the second full-width button takes that space.

## Why the difference appeared

Mechanisms added in 1.1 that affected this output:

- `shape.mjs` plus the 16-shape composition deck → "specimen sheet" was dealt, so hero posture and section order did not fall back to "hero + three cards".
- The Direction block gained a **signature** field and the **mirror / swap test** → the map itself became the signature.
- A **P/H/E/S/R/V pre-emit critique** before any code → the plan was revised first.
- The "adjacent sections must differ" and "2–3 vertical anchor lines" rules → catalogue rows and an asymmetric close-up section.
- "Never state a number you did not measure" plus render verification → the new page was rendered at 320/375/640/1280/1920 plus dark and reduced motion; the old page designed dark mode as tokens only.

## Honest notes

- Both subagents used the same model. One example is a qualitative demonstration, not statistical evidence.
- The new agent noticed that `world.mjs log --shape` was not wired up in 1.1 yet and wrote the log entry by hand. This was fixed after the A/B; the documented command now works.
- The placeholder email and invented map titles on the new page are **not product facts**; both versions disclose this in their Material Ask.
- Performance was not profiled; real-device touch and screen-reader passes were not run.
