# React & Tailwind Component Registries (`web`)

Load this file **only** in React / Next.js / Vite + Tailwind projects when deciding whether to pull an existing UI component or motion primitive instead of building from scratch (or when an MCP / `shadcn` registry is configured).

Never pull React libraries into standalone HTML, Vue/Svelte/Astro, or native mobile projects. Always respect the guardrail: **never add new npm dependencies without asking first** (unless the package or `shadcn` setup is already in `package.json` or the user asked to use a registry).

---

## 1. Decision Matrix (Pick by Job, Not Hype)

| Need | Recommended Source | When to Use | Watch Out For |
|---|---|---|---|
| **Accessible UI plumbing** (Dialog, Select, Command, Popover, Tabs, Table) | **shadcn/ui** (`ui.shadcn.com`) | Any React + Tailwind app needing keyboard/ARIA correctness | Default `zinc`/`slate` + `rounded-lg border shadow-sm` everywhere ("component-kit defaultitis") |
| **Complex stateful `app` widgets** (Kanban, Gantt, Dropzone, rich Data Table) | **Kibo UI** (`kibo-ui.com`) | `app` mode dashboards/workspaces needing real multi-state logic | Pulling heavy widgets into simple `marketing` or `docs` surfaces |
| **AI & Agent UI** (tool calls, thinking/execution traces, approval cards, chat streams) | **affectUI** (`affectui.com`), **Knowns UI** (`knowns-ui.com`) | AI-product screens (`affectUI` is single-file `.tsx` with zero Tailwind/Motion deps; `Knowns UI` uses `shadcn` registry) | Using agent traces/cards outside AI products; check MIT vs. Pro license in `affectUI` |
| **Quiet micro-interactions & transitions** | **Motion Primitives** (`motion-primitives.com`), **Animate UI** (`animate-ui.com`), **Arc UI** (`uiarc.dev`) | 1–2 purposeful arrival, disclosure, or tab transitions on `marketing` or `app` | Missing `prefers-reduced-motion`, animating layout properties, or `Arc Pro` gated blocks |
| **Community / Showpiece effects** (aurora beams, 3D tilt, marquees, particles) | **21st.dev**, **Bencho**, **Magic UI**, **Aceternity UI**, **React Bits**, **Cult UI** | **Off by default.** Use *only* if the user's brief explicitly asks for high-motion or showpiece visuals, capped at **1 focal moment** | Heavy slop tells: glow shadows, `transition: all`, gradient text, decorative loops, `hover:scale`, card walls |
| **Paid design kits / visual canvases** | **Uberdesigner** (`uberdesigner.ai`), **HorizonX** (`horizonx.so`), **MagicPath** (`magicpath.ai`) | Never require paid kits or external canvases; apply the pipeline below only if the user already provides/connects their own MCP or kit | Importing full generic SaaS templates instead of fitting the dealt `shape` and `world` |

---

## 2. Mandatory Sanitization Pipeline (Pull → Retokenize → Strip Slop → Lint)

Any component pulled via `npx shadcn@latest add`, copy-paste, or an MCP server (`shadcn`, `21st.dev`, `Arc UI`, `Bencho`, `affectUI`, `Uberdesigner`) **must** pass these four steps before shipping:

1. **Retokenize:** Replace raw `zinc-*`, `slate-*`, `indigo-*`, and hardcoded hex colors with the project's tokens (or the dealt `idnd` world's OKLCH variables in `globals.css`). Match the world's font families and radius scale (`2px`–`14px`).
2. **Climb down the Surface Ladder:** Strip redundant `rounded-lg border shadow-sm` wrappers, nested cards, `icon-tile` boxes, and `tracked-caps` eyebrows so the pulled block fits the screen's hierarchy cleanly.
3. **Strip motion & slop tells:** Replace `transition-all` with explicit properties (`transform, opacity, color, background-color, border-color`), remove `hover:scale-105` on cards, drop colored `glow-shadow`s, remove decorative `status-dot`s, and add `prefers-reduced-motion: reduce` / `motion-reduce:` fallbacks.
4. **Verify:** Run `node <skill-dir>/scripts/check.mjs <files> --json` and inspect the rendered result in Light/Dark mode and `375px` / `1280×800` before closing.
