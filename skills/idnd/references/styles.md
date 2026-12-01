# Style Presets & Targeted Redesigns (`styles`, `redesign`)

Load this file when the user asks to browse available styles (`styles`) or convert an existing app or page into a specific named design language (`redesign <style>` — e.g. `redesign materialyou`, `redesign monochrome`, `redesign hig`).

Unlike [worlds.md](worlds.md) (which randomizes greenfield starter tokens so new builds don't converge), style presets live outside the random dealer and apply **only when explicitly requested** ("The brief wins").

---

## 1. Showing the Style Library (`styles`)

Run the preset inspector and present the available styles cleanly (no CSS jargon unless asked):

```bash
node <skill-dir>/scripts/style.mjs list [--platform <web|android|ios|flutter|react-native>]
```

Include the exact command examples the user can copy (`redesign materialyou`, `redesign monochrome`, `redesign hig`, `redesign swiss`, `redesign terminal`, `redesign tactile`) and which platforms each preset fits best.

---

## 2. Executing a Targeted Redesign (`redesign <style>`)

1. **Resolve the preset first** (aliases like `monochroism` → `monochrome`, `m3` / `material-you` → `materialyou`, `apple` / `cupertino` → `hig`, `vercel` → `monochrome` resolve automatically):
   ```bash
   node <skill-dir>/scripts/style.mjs show <style>
   ```
   If no matching preset exists, run `style.mjs list` and ask the user which style (or `custom`) they want instead of guessing.
2. **Load the platform guide:** [mobile.md](mobile.md) or [web.md](web.md) + [craft-tokens.md](craft-tokens.md).
3. **Lock scope & protect logic:** Keep routes, business logic, forms, navigation structure (unless the chosen platform idiom requires native tabs/rails), copy honesty, and data states intact. Replace the visual layer **wholesale** (`tokens`, `surface containers`, `geometry`, `typography`, `interaction styling`) to match the preset—never leave half the screen in leftover zinc/purple slop.
4. **Translate cleanly to the target framework:**
   - **`materialyou` on Android Compose / Flutter / RN:** Update `MaterialTheme.colorScheme` / `ThemeData` tonal surface containers (`surfaceContainerLow`..`Highest`), `primaryContainer`/`onPrimaryContainer`, pill/squircle geometry (`16–28dp`), Material Symbols, and system `NavigationBar`/`NavigationRail`. Keep predictive back and `48dp` targets intact.
   - **`monochrome` on Web / React / Next.js:** Strip decorative gradients/hues cleanly (`0`-chroma OKLCH ground/surface steps), switch to sharp `1px` hairlines (`rule`), inverted solid primary CTA (`ink` bg + `paper` text), tabular figures, and explicit semantic colors only for real error/warning/success states. Keep focus rings bold (`2px solid var(--color-ink)`).
   - **`hig` on iOS / Cross-platform Mobile:** Apply semantic system colors, `InsetGrouped` list hierarchy, SF Symbols, Dynamic Type scaling, and `44pt` touch targets without custom edge-swipe blockers.
   - **`swiss` / `terminal` / `tactile`:** Apply the exact tokens, font imports, radii scale, and layout/chrome rules returned by `style.mjs show`.
5. **Enforce The Floor:** Presets **never** waive `idnd` Floor rules. Verify `≥ 4.5:1` body contrast, loaded webfonts on Web, reduced motion, zero horizontal overflow, and zero debug chrome via:
   ```bash
   node <skill-dir>/scripts/check.mjs <targets> --json
   ```
   Render and inspect both Light & Dark modes (plus phone/desktop sizes), and record the chosen style in `.idnd/project.md` so future edits preserve it.
