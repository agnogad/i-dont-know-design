# Project Memory & Setup (`setup`)

`.idnd/` stores compact, git-friendly project context so `idnd` never re-asks settled questions, never fights your real brand, and never repeats the same starter world twice in a row.

---

## 1. Files in `.idnd/`

- **`.idnd/project.md`** (commit to git): Standing product, brand, accepted exceptions, and off-limits areas. Under 1 page.
- **`.idnd/config.json`** (commit to git): Project-wide linter config (`ignoreRules`, `ignorePaths`).
- **`.idnd/log.json`** (optional to commit): Build & score history used by `world.mjs` to avoid repeating starter worlds and track score progress.

---

## 2. Running `setup`

1. **Scan the repo first:** Read `package.json`, `Package.swift`, `build.gradle*`, `pubspec.yaml`, Tailwind/CSS tokens, and existing theme files to infer stack, platforms, colors, and fonts.
2. **Ask only what code cannot tell you** (one message, max 4 plain questions):
   - What are the top 1–3 things users open this product to do?
   - Who uses it and in what situation? (e.g., *"devs at a desk all day"*, *"shoppers on mobile"*)
   - What visual decisions are real brand commitments that must stay? (logo, brand color, typeface)
   - Are any screens, controls, or flows off-limits?
3. **Write `.idnd/project.md`** using the schema below (if it already exists, update only what changed).

```markdown
# Project Context (idnd)

Stack: <framework(s) and UI kit>
Platforms: <Web | iOS | Android | Mobile + Web>

## Top Tasks
1. <core user task and primary screen/route>

## Users & Context
<1–2 plain lines: who they are, where/how they use it>

## Brand Commitments
- Color: <real brand hex/oklch and where it comes from, or "none yet">
- Type: <real brand fonts, or "none yet">
- Keep: <intentional brand choices that override slop tells, e.g. "purple gradient comes from our app icon">

## Accepted Exceptions (Waivers)
- <rule-id or tell>: <plain reason why it stays> (<YYYY-MM-DD>)

## Learned Taste (from corrections)
- <class of choice, not one instance>: <rule> — <why, in the user's words> (<YYYY-MM-DD>)

## Appearance Ledger
- <recent world + shape dealt, so consecutive builds do not converge>

## Off-Limits
- <screen, route, or control that must not be changed without asking>
```

---

## 3. Recording Waivers & Ignores

- **Project-wide exception:** Add a line under `## Accepted Exceptions` in `.idnd/project.md`, and add the rule ID to `.idnd/config.json`:
  ```json
  {
    "ignoreRules": ["status-dot"],
    "ignorePaths": ["src/legacy/"]
  }
  ```
- **Single-line false positive:** Add an inline comment on the same line or the line immediately above:
  - JS/TS/Swift/Kotlin/Dart: `// idnd-ignore <rule-id>`
  - CSS: `/* idnd-ignore <rule-id> */`
  - HTML/Vue/Svelte/Astro/XML: `<!-- idnd-ignore <rule-id> -->`

Never waive a **Floor** rule unless it is a confirmed static-analysis false positive (explain why in the comment).

**Record corrections as taste, not as one-off fixes.** When the user rejects or silently edits a design choice, generalize it to a class ("buttons in tables use the quiet style, not the filled one"), attach the reason in their words and today's date, and put it under **Learned Taste**. If a mechanical check can enforce it, add that check instead of another sentence—"a check beats a sentence." Keep the **Appearance Ledger** to the last 3 world + shape pairs you dealt.
