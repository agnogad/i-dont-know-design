<p align="center">
  <img src="docs/logo.svg" alt="idnd logo" width="72" height="72">
</p>

<h1 align="center">idnd — I Don't Know Design</h1>

<p align="center">
  <strong>Zero-jargon AI design skill for developers who build great software and say <em>"I don't know design."</em></strong><br>
  Build new UIs, fix AI-generated slop, and audit Web &amp; Native Mobile apps — with plain-English explanations of <em>why</em> every choice works.<br>
  <a href="https://agnogad.github.io/i-dont-know-design/"><strong>Live Landing Page →</strong></a> ·
  <a href="https://agnogad.github.io/i-dont-know-design/examples/"><strong>Examples Library (24 Builds) →</strong></a> ·
  <a href="#install"><strong>Install</strong></a> ·
  <a href="#usage"><strong>Usage</strong></a> ·
  <a href="#standalone-cli-tools-zero-ai-required"><strong>CLI Tools</strong></a>
</p>

<p align="center">
  <sub>
    Style editions:
    <a href="https://agnogad.github.io/i-dont-know-design/styles/swiss/">Swiss</a> ·
    <a href="https://agnogad.github.io/i-dont-know-design/styles/materialyou/">Material You</a> ·
    <a href="https://agnogad.github.io/i-dont-know-design/styles/monochrome/">Monochrome</a> ·
    <a href="https://agnogad.github.io/i-dont-know-design/styles/hig/">Apple HIG</a> ·
    <a href="https://agnogad.github.io/i-dont-know-design/styles/terminal/">Terminal</a> ·
    <a href="https://agnogad.github.io/i-dont-know-design/styles/tactile/">Tactile</a>
  </sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/deps-0-161614" alt="Zero dependencies">
  <img src="https://img.shields.io/badge/rules-36%20static-c8251d" alt="36 static rules">
  <img src="https://img.shields.io/badge/starter%20worlds-10-161614" alt="10 starter worlds">
  <img src="https://img.shields.io/badge/style%20presets-6-c8251d" alt="6 style presets">
  <img src="https://img.shields.io/badge/shapes-16-161614" alt="16 composition shapes">
  <img src="https://img.shields.io/badge/agents-7%20supported-c8251d" alt="7 coding agents">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-161614" alt="MIT license"></a>
</p>

<p align="center">
  <img src="docs/comparison.png" alt="Fair A/B comparison of the idnd landing page built with the exact same prompt: Without idnd (8 Floor hits, default purple-blue AI template) vs. With idnd (Swiss Grid dealt, 0 Floor and 0 Reflex hits)" width="100%">
</p>

---

## Same Prompt, Fair A/B Test

To test `idnd` honestly without cherry-picking, we built **this project's own landing page** twice in two completely fresh, isolated agent sessions using the exact same neutral prompt (*"Build a single-file landing page for idnd... Make it look as good as you can."*):

| Metric | Without `idnd` ([`docs/demo/before.html`](docs/demo/before.html)) | With `idnd` ([`site/index.html`](site/index.html)) |
|---|---|---|
| **First-viewport look** | Default dark purple-blue AI template: glowing CTA, gradient headline text, status-dot eyebrow pill, middle-dot meta bar, fake macOS window cut off at the fold | Dealt **Swiss Grid** world: warm off-white paper, solid ink, single signal-red CTA, honest hairline specs, full live `idnd check` inspector cleanly above `1280×800` |
| **Static linter (`check.mjs`)** | **8 Floor hits** (6× `transition: all`, 2× `gradient-text`) | **0 Floor · 0 Reflex hits** (zero waivers) |
| **Manual edits to desktop hero** | None | None |

You can open both [`site/index.html`](site/index.html) (the official `idnd` landing page) and [`docs/demo/before.html`](docs/demo/before.html) directly in a browser to inspect every line.

### 12-Project Benchmark Library (24 Live Builds)

We ran **12 distinct prompts × 2 isolated sessions (24 standalone HTML builds)** in **Antigravity** across **`Gemini 4 Hydrogen (High)` (`idnd v1.2`)** and **`Gemini 4 Hydrogen (Medium)`**—covering `marketing`, `app`, `docs`, and `showcase` modes and **all 10 starter worlds**. Explore and filter all 24 builds by model tier and surface mode in the **[Interactive Examples Library](https://agnogad.github.io/i-dont-know-design/examples/)**:

| Project | Harness / Model | Mode | World Dealt (`idnd`) | Without `idnd` (`check.mjs`) | With `idnd` (`check.mjs`) | Comparison |
|---|---|---|---|---|---|---|
| **Kova** (Uptime Monitor) | Antigravity · `Gemini 4 Hydrogen (High)` | `marketing` | Graphite Studio | 12 hits (`7 Floor · 5 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/kova/comparison.png) |
| **Hearth** (Lisbon Sourdough Bakery) | Antigravity · `Gemini 4 Hydrogen (High)` | `marketing` | Sunlit Market | 4 hits (`2 Floor · 2 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/hearth/comparison.png) |
| **Pulseboard** (Agency Billing Dashboard) | Antigravity · `Gemini 4 Hydrogen (High)` | `app` | Ledger | 5 hits (`4 Floor · 1 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/pulseboard/comparison.png) |
| **VerveDB** (Vector Database Docs) | Antigravity · `Gemini 4 Hydrogen (High)` | `docs` | Blueprint | 20 hits (`19 Floor · 1 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/verve-docs/comparison.png) |
| **Solis Studio** (Zurich Architecture) | Antigravity · `Gemini 4 Hydrogen (High)` | `showcase` | Swiss Grid | 4 hits (`4 Floor · 0 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/solis-studio/comparison.png) |
| **Tempo FM** (Berlin Internet Radio) | Antigravity · `Gemini 4 Hydrogen (High)` | `marketing` | Midnight Signal | 5 hits (`4 Floor · 1 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/tempo-fm/comparison.png) |
| **Folio Press** (Typography Handbook) | Antigravity · `Gemini 4 Hydrogen (Medium)` | `docs` | Paper & Ink | 5 hits (`3 Floor · 2 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/folio-press/comparison.png) |
| **Cadence** (Runner PT Tracker) | Antigravity · `Gemini 4 Hydrogen (Medium)` | `app` | Soft Clay | 11 hits (`11 Floor · 0 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/cadence-app/comparison.png) |
| **Signal 2026** (Compiler Conference) | Antigravity · `Gemini 4 Hydrogen (Medium)` | `marketing` | Broadside | 3 hits (`2 Floor · 1 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/signal-conf/comparison.png) |
| **Railtime** (Commuter Utility App) | Antigravity · `Gemini 4 Hydrogen (Medium)` | `app` | Native Clean | 6 hits (`4 Floor · 2 Reflex`) | 1 hit (`1 Floor · 0 Reflex`, legacy v1.0) | [comparison](examples/railtime/comparison.png) |
| **Quartz CLI** (Static Site Docs) | Antigravity · `Gemini 4 Hydrogen (Medium)` | `docs` | Graphite Studio | 9 hits (`8 Floor · 1 Reflex`) | **0 Floor · 0 Reflex** | [comparison](examples/quartz-docs/comparison.png) |
| **Kiln & Clay** (Kyoto Ceramics Studio) | Antigravity · `Gemini 4 Hydrogen (Medium)` | `showcase` | Sunlit Market | 7 hits (`3 Floor · 4 Reflex`) | 3 hits (`0 Floor · 3 Reflex`, legacy v1.0) | [comparison](examples/kiln-ceramics/comparison.png) |
| **Total (12 pairs / 24 sites)** | **2 tiers · Gemini 4 Hydrogen** | **4 modes** | **10 / 10 worlds** | **91 hits (`71 Floor · 20 Reflex`)** | **0 on all 7 v1.2 builds** (4 legacy v1.0 hits) | [`examples/manifest.json`](examples/manifest.json) |

---

## Runnable Native & Product Examples

- **Expo (React Native):** [native/address-editor/](native/address-editor/) — before/after address form with screenshots and Playwright interaction tests.
- **SwiftUI:** [native/swiftui-profile/](native/swiftui-profile/) — Dynamic Type, safe-area inset, and native back navigation checks.
- **Flutter:** [native/flutter-checkout/](native/flutter-checkout/) — predictive back (`PopScope`) and dynamic text scaling checks.
- **Invoice Detail (Web):** [examples/invoice-detail/](examples/invoice-detail/README.md) — same data model rendered for an accounting dashboard and a customer portal.

---

## Install

Requires Node.js 18+. Zero runtime dependencies.

```bash
npx i-dont-know-design
```

The installer detects the coding agents on your machine and copies `skills/idnd/` into each one:

| Agent | Global Install Path | Invoke |
|---|---|---|
| **Google Antigravity** | `~/.gemini/config/skills/idnd` | `/idnd` |
| **Claude Code** | `~/.claude/skills/idnd` | `/idnd` |
| **Codex CLI** | `~/.agents/skills/idnd` | `$idnd` |
| **Cursor** | `~/.agents/skills/idnd` | `/idnd` |
| **OpenCode** | `~/.agents/skills/idnd` | `/idnd` |
| **Gemini CLI** | `~/.gemini/skills/idnd` | `/idnd` |
| **GitHub Copilot** | `.github/skills/idnd` (per project) | Natural language / `idnd` |

### Install options

```bash
npx i-dont-know-design --agent antigravity,claude,codex   # specific agents only
npx i-dont-know-design --project                          # install into current repo (.agents/skills/idnd)
npx i-dont-know-design --dir ./custom/skills              # install into a custom folder
npx i-dont-know-design --dry-run                          # preview paths without writing files
```

---

## Usage

You don't need to memorize design terms or 20 sub-commands. Just talk normally or pick a command:

```text
/idnd build a landing page for my CLI tool
/idnd fix this dashboard — it looks AI-generated
/idnd redesign materialyou src/screens/HomeScreen.kt
/idnd redesign monochrome
/idnd styles
/idnd check src/screens/CheckoutScreen.tsx
/idnd setup
```

| Command | What it does |
|---|---|
| **`build [target]`** | Classifies surface mode (`marketing`, `app`, `docs`, `showcase`, `component`) → asks 3–4 plain questions once → proposes a Direction (or deals 3 non-repeating starter worlds) → builds the first viewport first → lints & reviews → closes with a plain-English **Why it works** summary. |
| **`fix [target]`** | Triages **Heavy / Light / Healthy** (leaves healthy screens alone) → fixes tokens & shared components → runs **8 ordered passes** (Spacing → Color → Icons → Copy → Type → Layout → Details & States → Motion). |
| **`redesign <style> [target]`** | Unslops and converts an existing app or page into a named style preset (`materialyou`, `monochrome`, `hig`, `swiss`, `terminal`, `tactile`) while preserving business logic and passing Floor checks. |
| **`styles`** | Lists all built-in named style presets, aliases (`monochroism`, `m3`, `vercel`, `cupertino`), and target platforms without editing any files. |
| **`check [target]`** | Read-only audit: 3-persona walkthrough → 36-rule static scan → 6-dimension score (`/24`) → honest **Not checked** list. Zero edits. |
| **`setup`** | Captures your stack, top tasks, real brand rules, accepted waivers, and off-limits screens in `.idnd/project.md`. |

---

## What `idnd` Solves

1. **Refuses both AI defaults:** Catches the *old* AI default (purple-blue gradients, glows, sparkles, emoji icons, hype copy) **and** the *new tasteful* AI default (white/zinc card walls, gray borders, Inter + timid blue accent, icons in tinted squares, tracked-caps eyebrows, `"Welcome back!"` above 3 fake KPI tiles).
2. **Task & truth before decoration:** Ranks broken flows, hidden primary actions, missing `loading`/`empty`/`error`/`offline` states, accessibility, native platform fit, and honest numbers above visual flair.
3. **Shape before style:** Deals a macrostructure (16 shapes: hero posture, nav, section order, signature) *and* a visual world separately, so consecutive builds never collapse into the same hero → three cards → FAQ stack. Scores the plan on six axes before writing code.
4. **Quiet chrome, one bright moment:** Keeps navigation, containers, and borders calm so 1–2 genuine product moments carry the screen; names the signature moment before styling.
5. **Measured, not asserted:** Renders and checks the first screen before building below the fold; reports only numbers actually measured and never claims a visual pass from code inspection alone.
6. **Web + Native Mobile from day one:** Covers HTML/CSS, Tailwind, React, Next.js, Vue, Nuxt, Svelte, Astro, Angular, SwiftUI, UIKit, Jetpack Compose, Android XML, React Native, Expo, and Flutter.
7. **Teaches while building:** Closes every build or fix with 3–5 plain-English bullets explaining *why* key choices were made—no design jargon—and records user corrections as class-level taste rules.

---

## Standalone CLI Tools (Zero AI Required)

### 1. 36-Rule Static UI/UX Linter (`check`)

Runs offline with zero dependencies and exits with code **`2`** when findings match `--fail-on` (great for CI/PR gates):

```bash
npx i-dont-know-design check src/
npx i-dont-know-design check src/ --json --fail-on floor
npx i-dont-know-design check ios/ --platform mobile
npx i-dont-know-design check --list-rules
npx i-dont-know-design check --init          # create .idnd/config.json
```

For workspaces, `idnd check web/ mobile/` detects the platform from each file’s nearest project manifest. The report says `mixed` when it covers multiple platforms. Overlapping targets count each file once. Use `--platform` to override detection for the entire scan, or `--sarif` to emit SARIF v2.1.0 JSON for GitHub Code Scanning (`github/codeql-action/upload-sarif`).

- **Floor rules (never waivable):** `clickable-div`, `focus-removed`, `zoom-disabled`, `img-no-alt`, `placeholder-label`, `fixed-text-size`, `safe-area-off`, `back-gesture`, `keyboard-cover`, `transition-all`, `reduced-motion`, `slop-gradient`, `gradient-text`, `nested-cards`, `emoji-icon`, `unloaded-font`, `debug-chrome-leak`, `unverified-claim`, `invented-stat`, `oops-error`.
- **Reflex rules (waivable on the record):** `template-theme`, `glow-shadow`, `glass-everywhere`, `sparkle-icon`, `status-dot`, `tracked-caps-label`, `middle-dot-meta`, `icon-tile`, `drawer-nav`, `hover-only`, `hover-scale`, `decorative-pulse`, `buzzword-copy`, `welcome-back`, `vague-button`, `unvirtualized-list`.

Silence a confirmed false positive inline (`// idnd-ignore <rule-id>`, `/* idnd-ignore <rule-id> */`, or `<!-- idnd-ignore <rule-id> -->`), or project-wide in `.idnd/config.json`:

```json
{
  "ignoreRules": ["status-dot"],
  "ignorePaths": ["src/legacy/"]
}
```

### 2. Anti-Convergence Starter Worlds (`world`)

10 sharply distinct curated worlds in OKLCH with automatic rotation against `.idnd/log.json` so consecutive projects never converge on the same template:

```bash
npx i-dont-know-design world list
npx i-dont-know-design world deal --mode marketing --prompt "coffee roaster" --log .idnd/log.json
npx i-dont-know-design world show swiss-grid
```

| World | Ground | Feel | Best For |
|---|---|---|---|
| `paper-ink` | Warm light | Calm, editorial, readable | Docs, blogs, writing tools, journals |
| `graphite-studio` | Neutral dark | Focused modern tool chrome | Dashboards, dev tools, SaaS workspaces |
| `blueprint` | Cool light | Technical, crisp, structured | APIs, CLIs, cloud infra, engineering docs |
| `sunlit-market` | Warm stone | Human, tactile, botanical | Food, shops, craft brands, commerce |
| `swiss-grid` | Crisp light | Architectural, bold, signal red | Portfolios, agencies, catalogs, galleries |
| `midnight-signal` | Deep ink-navy | Atmospheric dark + warm amber | Audio, media, streaming, night tools |
| `soft-clay` | Soft warm light | Friendly, approachable, rounded | Consumer apps, health, habits, communities |
| `ledger` | Clean light | High-density tabular precision | Finance, billing, admin, data tables |
| `broadside` | Warm cream/ink | Poster-scale display typography | Launches, events, conferences, manifestos |
| `native-clean` | System light/dark | 100% iOS HIG & Material 3 | SwiftUI, UIKit, Compose, RN, Flutter apps |

### 3. Anti-Convergence Shape Dealer (`shape`)

A world sets the palette; a **shape** sets the structure. The dealer rotates 16 macrostructures against the same `.idnd/log.json`, so consecutive builds differ in hero posture, nav, and section order as well as color:

```bash
npx i-dont-know-design shape list --mode marketing
npx i-dont-know-design shape show specimen-sheet
npx i-dont-know-design shape deal --mode marketing --prompt "map shop" --log .idnd/log.json
```

Deal a shape and a world together; log both at the end of a build with `--shape <slug>`.

### 4. Named Style Presets & Live Editions (`style`)

Need an explicit design system instead of random starter worlds? Use **`/idnd redesign <style>`** or **`node skills/idnd/scripts/style.mjs`**:

```bash
node skills/idnd/scripts/style.mjs list
node skills/idnd/scripts/style.mjs list --platform android
node skills/idnd/scripts/style.mjs show materialyou
node skills/idnd/scripts/style.mjs show monochroism   # alias -> monochrome
```

| Style Preset | Aliases | Platforms | Look & Live Landing Copy |
|---|---|---|---|
| `materialyou` | `m3`, `material-you` | Android, Flutter, RN, Web | Tonal M3 containers, dynamic seed roles, full pill CTAs — [Live copy →](https://agnogad.github.io/i-dont-know-design/styles/materialyou/) |
| `monochrome` | `monochroism`, `vercel`, `geist` | Web, Desktop, RN | Zero-chroma black/white canvas, 1px hairlines, inverted CTA — [Live copy →](https://agnogad.github.io/i-dont-know-design/styles/monochrome/) |
| `hig` | `apple-hig`, `cupertino`, `ios` | iOS, RN, Flutter, Web | System semantic neutrals, InsetGrouped rows, Dynamic Type — [Live copy →](https://agnogad.github.io/i-dont-know-design/styles/hig/) |
| `swiss` | `swiss-grid`, `international` | Web, Docs | Crisp off-white architectural grid, 2px sharp radii — [Live copy →](https://agnogad.github.io/i-dont-know-design/styles/swiss/) |
| `terminal` | `cli`, `devtools` | Web, Desktop | Slate-dark ground, emerald signal accent, monospace titles — [Live copy →](https://agnogad.github.io/i-dont-know-design/styles/terminal/) |
| `tactile` | `warm-craft`, `soft-clay` | Web, Android, iOS, RN, Flutter | Warm stone ground, concentric soft corners, terracotta CTA — [Live copy →](https://agnogad.github.io/i-dont-know-design/styles/tactile/) |

All 6 landing editions share a top switcher bar inside [`site/index.html`](site/index.html) and are regenerated cleanly with `node scripts/build-site-styles.mjs`.

---

### 5. Source Inspector (`inspect`)

Run `idnd inspect path/to/app --json` to find reusable exports (including barrel re-exports and `tsconfig.json` path aliases), their import sites, CSS custom properties, class selectors, and responsive rules, with source locations. The scan is read-only and dependency-free. The [existing-project guide](skills/idnd/references/existing-projects.md) uses that evidence to plan the screen and check realistic data states.

See the [two invoice implementations](examples/invoice-detail/README.md) for a worked example of the same brief on an accounting dashboard and a customer portal.

### 6. Browser Journey Verify & Compare (`verify`, `compare`)

`idnd verify` opens a running web app in Chromium at 320 × 640 (or `--viewport WIDTHxHEIGHT`) and exercises a named task. Pass `--a11y` to include a baseline DOM accessibility check (`lang`, landmarks, headings, image `alt`, labels, and accessible button/link names), and `--timeout <ms>` (100–120000) for slower pages. Run it from a project with Playwright installed (`npm install -D playwright`, then `npx playwright install chromium`). The install and static lint commands still run without browser dependencies.

To try the address comparison from this checkout, start the web demo with `npm ci && npm run web` inside `native/address-editor`. Open another terminal in that same directory and use the URL printed by Expo:

```sh
node ../../bin/install.js verify http://localhost:8081 --task address-before
node ../../bin/install.js verify http://localhost:8081 --task address-after --json
```

The task submits an empty town, checks the error and keyboard focus, corrects the town, activates Save with Enter and reopens the form. The original form should report one focus failure and complete the save. The revised form should pass every step.

Each run writes its own `report.json` in `.idnd/verify/run-*/`, plus a viewport screenshot for each failure when the page is available. Use `--out <directory>` to change the destination. Exit code 0 means the task passed, 2 means a step failed, and 1 indicates a command or setup error.

For another app, pass `--task ./task.mjs`. A trusted local task module exports a default async function receiving `{ page, expect, step, check }`. Await each operation. Use `step(name, action)` when later steps depend on success, or `check(name, assertion)` to record a failure and continue the journey. Modules execute as local Node code. The [docs search](examples/verify-tasks/docs-search.mjs) and [monitor status](examples/verify-tasks/monitor.mjs) examples run against the Quartz and Kova After pages respectively.

#### Compare a release candidate against a baseline (`compare`)

Start both revisions with equivalent disposable test data. From the project that has Playwright installed, run the same trusted task against both URLs:

```sh
idnd compare http://localhost:3000 http://localhost:3001 --task ./checkout.mjs
```

By default the command runs each revision twice at 320 × 640 and twice at 1280 × 800. Each execution starts with fresh browser storage. The runner alternates which revision goes first each round. To test a tablet viewport three times, pass `--viewport 768x1024 --repeat 3`. Repeat the viewport flag to include more sizes, and pass `--a11y` or `--timeout <ms>` when needed. Use distinct, stable step names and keep task data local to each invocation. A task that changes server-side data should reset its fixtures between runs.

Open the resulting `index.html` for per-step verdicts, run errors and screenshots. The first run captures both sides of every executed step. Later runs capture failures. Share the whole comparison directory to keep image and JSON links working. Use `--json` for machine output or `--out` to choose an artifact directory.

| Exit | Meaning |
| --- | --- |
| 0 | No newly failing step. Consistent pre-existing failures remain visible. |
| 1 | Command or setup error. |
| 2 | At least one step consistently passed on the baseline and failed on the candidate. |
| 3 | No confirmed regression, but the comparison was inconclusive. Inspect unstable, skipped, missing or ambiguously named steps. |

An improved step must fail consistently on the baseline and pass consistently on the candidate at the same viewport. A failed baseline navigation or task setup cannot establish an improvement. The gate measures the supplied journey. The screenshots are evidence for human review.

### 7. Environment & Config Doctor (`doctor`)

Run `idnd doctor [project-directory] [--json]` to verify Node.js (`>=18`), detected platform, `.idnd/config.json` schema validity, project briefs (`.idnd/project.md`, `DESIGN.md`), and Playwright/Chromium readiness without modifying any files.

## Repository Structure

```text
.
├── bin/install.js              # Multi-agent installer + check/inspect/verify/compare/world/shape/style router
├── scripts/
│   ├── build-site-styles.mjs   # Generates 6 themed style editions under site/styles/
│   └── test-package.mjs        # Verifies npm pack layout and both CLI binaries
├── site/
│   ├── index.html              # Canonical Swiss landing page + style switcher bar
│   └── styles/<slug>/          # Dedicated landing editions (materialyou, monochrome, hig, swiss, terminal, tactile)
├── docs/
│   ├── logo.svg                # Brand mark (matches site favicon)
│   ├── comparison.png          # Fair A/B comparison graphic
│   └── demo/                   # Baseline before.html + before.png / after.png captures
├── examples/                   # 24 live HTML A/B builds, invoice-detail, verify-tasks
├── native/                     # Expo (address-editor), SwiftUI (swiftui-profile), Flutter (flutter-checkout)
├── skills/idnd/
│   ├── SKILL.md                # Tier-2 router + unwaivable Floor + pre-flight flow
│   ├── agents/openai.yaml      # Codex CLI metadata
│   ├── scripts/
│   │   ├── check.mjs           # Zero-dep multi-stack static detector (--json / --sarif / --init)
│   │   ├── inspect.mjs         # Source & token evidence scanner
│   │   ├── doctor.mjs          # Environment, config, and Playwright readiness check
│   │   ├── verify.mjs          # Browser journey verifier (--viewport / --a11y / --timeout)
│   │   ├── compare.mjs         # Repeated baseline vs. candidate journey comparator
│   │   ├── journey.mjs         # Shared Playwright journey & a11y runner
│   │   ├── comparison.mjs      # Verdict & HTML comparison report builder
│   │   ├── tasks/address.mjs   # Built-in address form verification tasks
│   │   ├── rules.mjs           # 36 Floor & Reflex rules
│   │   ├── world.mjs           # 10-world dealer & rotation logger
│   │   ├── shape.mjs           # 16-shape macrostructure dealer (shares the log)
│   │   └── style.mjs           # Named style preset resolver & catalog CLI
│   └── references/             # Loaded strictly on-demand (progressive disclosure)
│       ├── existing-projects.md
│       ├── floor-and-gates.md
│       ├── modes-and-build.md
│       ├── fix-passes.md
│       ├── worlds.json / .md
│       ├── shapes.json / .md
│       ├── styles.json / .md
│       ├── registries.md       # React/Tailwind registry pipeline & sanitization
│       ├── motion.md           # Choreographed CSS & Motion recipes by surface mode
│       ├── craft-tokens.md
│       ├── web.md
│       ├── mobile.md
│       ├── project-memory.md
│       └── reviewer.md
└── test/                       # Node built-in test runner (zero deps)
```

## Testing

```bash
npm test
npm run test:package
```

The unit and fixture tests cover Web/Mobile slop & clean fixtures, sibling/nested card edge cases, multiline CSS/SwiftUI guards, platform auto-detection, starter-world and shape rotation, plugin manifests, rule-to-doc 1:1 parity, and installer safety. Gallery tests re-scan both editions of every published web pair and compare counts and rule IDs with the manifest. The package test packs and installs the actual tarball in a temporary project, runs both public CLI commands and checks the installed skill.

---

## Prior Art & Credits

`idnd` builds on lessons learned from pioneering open-source design skills (all prose and code here are written from scratch). The original four:

- **[Impeccable](https://github.com/pbakaus/impeccable)** by Paul Bakaus (Apache 2.0) — Surface modes, browser-surface theming, and isolated review.
- **[Hallmark](https://github.com/Nutlope/hallmark)** by Hassan El Mghari & Together AI (MIT) — Tiered `Floor` / `Reflex` / `Finish` gates, on-the-record waivers, job anatomy, and anti-repetition rotation.
- **[Unslop](https://github.com/heydamir/unslop)** by Damir Sokolovsky (`@heydamir`, CC BY 4.0) — Severity triage, "quiet chrome + one bright moment," ordered redline passes, and RTL design rules.
- **[unslop-anything](https://github.com/erkamyaman/unslop-anything)** by Erkam Yaman (MIT) — Empirical prioritization of user friction over aesthetics, cross-platform mobile + web static detection, and naming the "new tasteful AI default."

Version 1.1 additionally studied 18 design skills and folded in their non-overlapping mechanics: the pre-emit critique and job anatomy (Hallmark, Impeccable), material inventory, three-direction gate and failure-pattern repair format (Impeccable, Garden Skills, Taste Skill), worst-case-data and state workbenches (emilkowalski/skills, jakubkrehel/skills), escalation triggers and evidence bar (jakubkrehel/skills, XIAS), composition variance and squint test (XIAS, Oil UI), calibration dials and learned-taste capture (Garden Skills, emilkowalski/skills), usage-based motion mapping (transitions.dev), and the swap test / 3-second veto (Hallmark, Oil UI, Taste Skill). The studied repos: [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [Taste](https://github.com/Leonxlnx/taste-skill), [Impeccable](https://github.com/pbakaus/impeccable), [Hallmark](https://github.com/Nutlope/hallmark), [emilkowalski/skills](https://github.com/emilkowalski/skills), [Huashu Design](https://github.com/alchaincyf/huashu-design), [Unslop](https://github.com/heydamir/unslop), [Garden Skills](https://github.com/ConardLi/garden-skills), [Stitch Skills](https://github.com/google-labs-code/stitch-skills), [jakubkrehel/skills](https://github.com/jakubkrehel/skills), [ibelick/ui-skills](https://github.com/ibelick/ui-skills), [Logo Design Skill](https://github.com/kaankiziltug/logo-design-skill), [OpenPencil](https://github.com/ZSeven-W/openpencil), [transitions.dev](https://github.com/Jakubantalik/transitions.dev), [Oil UI](https://github.com/oil-oil/oil-ui), [Apple Design Skill](https://github.com/dickwu/apple-design-skill), [Designer Skills](https://github.com/Owl-Listener/designer-skills), and [UX/UI Agent Skills](https://github.com/plugin87/ux-ui-agent-skills).

## License

MIT © [agnogad](https://github.com/agnogad)
