# Starter Worlds & Anti-Convergence

A **starter world** is a material starting point (palette, typography voice, surface mood, radius) that prevents AI builds from converging on the same look twice. It never dictates your page's content **or its layout**—that is the shape dealer's job ([shapes.md](shapes.md)). Deal a world and a shape separately so neither axis collapses into the other.

---

## 1. Dealing Starter Worlds

When building a new surface (or doing a heavy redesign) without a locked brand system, run:

```bash
node <skill-dir>/scripts/world.mjs deal --mode <mode> [--prompt "<short prompt>"] [--log .idnd/log.json]
```

This deals **3 sharply different worlds** that fit the mode while automatically excluding worlds used in the last 3 entries of `.idnd/log.json`.

- **If the user wants choices** (or says *"I don't know what style to pick"*): present the 3 dealt worlds in 1 plain sentence each (no CSS jargon) and recommend the best fit.
- **If the user says *"go ahead"***: pick the strongest fit from the 3 dealt worlds, state why in one line, and build.
- **On `app` mode:** Remember that a world supplies **palette, typography, density, and one signature detail**—never weird navigation or costume controls. For native mobile apps that should feel 100% OS-native, `native-clean` is always a valid option.

After shipping a build, log it so the next project doesn't repeat the same look:

```bash
node <skill-dir>/scripts/world.mjs log --world <slug> --mode <mode> --summary "<short title>" --log .idnd/log.json
```

---

## 2. The 10 Curated Worlds (Quick Map)

Full OKLCH token values live in [worlds.json](worlds.json) (returned automatically by `world.mjs deal` and `world.mjs show <slug>`).

| Slug | Feel | Ground | Best Fit |
|---|---|---|---|
| `paper-ink` | Calm, editorial, readable | Warm light | Docs, blogs, writing tools, journals, education |
| `graphite-studio` | Crisp, focused, modern tool | Neutral dark | Dashboards, dev tools, workspaces, SaaS apps |
| `blueprint` | Technical, exact, structured | Cool light | APIs, CLIs, cloud infra, engineering docs |
| `sunlit-market` | Warm, tactile, human | Warm stone | Restaurants, shops, craft brands, commerce |
| `swiss-grid` | Sharp, architectural, bold | Pure crisp light | Portfolios, agencies, catalogs, galleries |
| `midnight-signal` | Deep, atmospheric, legible | Deep ink-navy | Audio, media, streaming, creative/night tools |
| `soft-clay` | Friendly, approachable, gentle | Soft warm light | Consumer apps, health, habits, communities |
| `ledger` | Dense, trustworthy, calm | Clean light | Finance, billing, admin panels, data tables |
| `broadside` | Loud, confident, poster-scale | Warm cream/ink | Launches, events, conferences, announcements |
| `native-clean` | 100% OS-native fluency | System light/dark | iOS (SwiftUI/UIKit), Android (Compose), RN, Flutter |

---

Need a **specific named aesthetic** instead of randomized starter worlds (`materialyou`, `monochrome` / Vercel-style, `hig`, `swiss`, `terminal`, `tactile`)? See [styles.md](styles.md) or run `node <skill-dir>/scripts/style.mjs list`.

---

## 3. Custom World Derivation (When User Asks for "Custom")

If the user asks for a bespoke direction (or has strong brand assets that don't match any starter world), derive it from evidence rather than from taste:

1. **Name the world:** its mechanism (what it does), its audience, and its cultural home. *"A print shop for city walkers who like paper more than apps."*
2. **List 7 concrete artifacts** from that real world—objects, rituals, signage, materials, graphic traditions—spanning **at least 3 material families**, ordered by resonance. Take **at most one** from the obvious cliché; the rest must be less expected.
3. **Three-direction gate:** build 3 full directions from different schools (e.g. editorial / industrial / playful), not three shades of the same minimal look. Each card names the mechanism borrowed, what was *not* borrowed, the hero asset, the skeleton, one bold move, and the sentence it is derived from. Show them and stop for a choice. Compare grayscale wireframes, not adjectives: of {skeleton, type, color, hero visual}, any two directions may share at most one.
4. **Borrow one layer, not the outfit.** From any reference, separate *problem / mechanism / expression*, borrow only one mechanism, and state it as a sentence with no visual details. Verify with a side-by-side "is this recognizably a new version?" test.
5. **Define 4 concrete choices:**
   - **Ground & ink** (OKLCH, tinted `0.005–0.015` chroma toward the world; no raw `#000`/`#fff` except pure Swiss/minimal paper)
   - **One accent + paired text color** (`--color-accent` + `--color-accent-ink` at ≥ 4.5:1 contrast), sourced from the product's own assets, never from a metaphor's material (brass, wood, darkroom are clones)
   - **Type voice** (1–2 families max; avoid default Inter-as-display, Playfair, Fraunces, Space Grotesk unless genuinely earned)
   - **One signature detail** that carries through the whole page, not just the hero.
6. Still obey **The Floor**, run the pre-emit critique, and verify with `check.mjs`. Do not differentiate directions by light vs. dark alone.
