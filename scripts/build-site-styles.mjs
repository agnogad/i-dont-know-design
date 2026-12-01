#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC_HTML = path.join(ROOT, "site", "index.html");
const STYLES_JSON = path.join(ROOT, "skills", "idnd", "references", "styles.json");
const OUT_BASE = path.join(ROOT, "site", "styles");

const STYLE_LABELS = {
  swiss: "Swiss",
  materialyou: "Material You",
  monochrome: "Monochrome",
  hig: "Apple HIG",
  terminal: "Terminal",
  tactile: "Tactile"
};

const FONT_LINKS = {
  swiss:
    "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap",
  materialyou:
    "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
  monochrome:
    "https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500&family=Geist:wght@400;500;600;700&display=swap",
  hig: null,
  terminal:
    "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap",
  tactile:
    "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
};

function buildOverrideCss(style) {
  const { slug, tokens, fonts } = style;
  const light = tokens.light || tokens.dark;
  const dark = tokens.dark || tokens.light;
  const defaultIsDark = slug === "terminal";

  const radiusBySlug = {
    swiss: "2px",
    materialyou: "20px",
    monochrome: "6px",
    hig: "12px",
    terminal: "4px",
    tactile: "14px"
  };

  const tokenBlock = (t, isDark) => `
      color-scheme: ${isDark ? "dark" : "light"};
      --color-paper: ${t.paper};
      --color-surface: ${t.surface};
      --color-ink: ${t.ink};
      --color-ink-secondary: ${isDark ? "oklch(82% 0.008 250)" : "oklch(34% 0.010 250)"};
      --color-ink-muted: ${t.inkMuted};
      --color-accent: ${t.accent};
      --color-accent-hover: ${t.accent};
      --color-accent-text: ${t.accent};
      --color-accent-ink: ${t.accentInk};
      --color-accent-surface: ${t.primaryContainer || t.surface};
      --color-rule: ${t.rule};
      --color-rule-strong: ${t.rule};
      --font-display: ${fonts.web.display};
      --font-body: ${fonts.web.body};
      --font-mono: ${fonts.web.mono};
      --radius: ${radiusBySlug[slug] || "8px"};
  `;

  let extraStructural = "";
  if (slug === "materialyou") {
    const surfaceHighLight = tokens.light.surfaceContainerHigh;
    const surfaceHighDark = tokens.dark.surfaceContainerHigh;
    extraStructural = `
    :root { --color-m3-high: ${surfaceHighLight}; --color-m3-container: ${tokens.light.primaryContainer}; --color-m3-on-container: ${tokens.light.onPrimaryContainer}; }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) { --color-m3-high: ${surfaceHighDark}; --color-m3-container: ${tokens.dark.primaryContainer}; --color-m3-on-container: ${tokens.dark.onPrimaryContainer}; }
    }
    :root[data-theme="dark"] { --color-m3-high: ${surfaceHighDark}; --color-m3-container: ${tokens.dark.primaryContainer}; --color-m3-on-container: ${tokens.dark.onPrimaryContainer}; }
    .style-edition-link, .btn-primary, .btn-quiet, .filter-btn, .agent-chip, .examples-chip, .examples-cta, .theme-toggle {
      border-radius: 9999px;
    }
    .style-edition-link[aria-current="page"], .tab-btn[aria-selected="true"] {
      background-color: var(--color-m3-container);
      color: var(--color-m3-on-container);
      border-color: transparent;
    }
    .install-bar {
      padding: 4px 4px 4px 12px;
      border-color: transparent;
      border-radius: 9999px;
      background-color: var(--color-surface);
    }
    .install-bar .btn-primary {
      border-inline-start: 0;
    }
    .inspector, .examples-callout, .agent-detail-box, .world-slot {
      border-color: transparent;
      border-radius: 24px;
      background-color: var(--color-surface);
    }
    .inspector-body, .inspector-status {
      background-color: var(--color-m3-high);
    }
    .tab-btn, .mode-switch {
      border-radius: 9999px;
      border-color: transparent;
    }
    .mode-btn[aria-pressed="true"] {
      border-radius: 9999px;
    }
    `;
  } else if (slug === "monochrome") {
    extraStructural = `
    :root {
      --color-pass: oklch(40% 0.14 150);
      --color-pass-surface: oklch(95% 0.02 150);
    }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) {
        --color-ink-secondary: oklch(82% 0 0);
        --color-pass: oklch(76% 0.14 150);
        --color-pass-surface: oklch(20% 0.03 150);
      }
    }
    :root[data-theme="dark"] {
      --color-ink-secondary: oklch(82% 0 0);
      --color-pass: oklch(76% 0.14 150);
      --color-pass-surface: oklch(20% 0.03 150);
    }
    .btn-primary, .examples-cta {
      background-color: var(--color-ink);
      color: var(--color-paper);
    }
    .tier-floor {
      border-color: var(--color-rule-strong);
      color: var(--color-ink);
      background-color: transparent;
    }
    .score-band.is-fail {
      background-color: var(--color-surface);
      color: var(--color-ink);
      border: 1px solid var(--color-rule-strong);
    }
    `;
  } else if (slug === "hig") {
    extraStructural = `
    .inspector, .agent-detail-box, .examples-callout, .world-slot {
      border-radius: 14px;
    }
    .style-edition-link, .filter-btn, .agent-chip, .examples-chip {
      border-radius: 9999px;
    }
    .btn-primary, .examples-cta {
      border-radius: 12px;
    }
    `;
  } else if (slug === "terminal") {
    extraStructural = `
    h1, h2, h3, .brand-mark {
      letter-spacing: -0.02em;
    }
    .hero-title {
      font-family: var(--font-mono);
      letter-spacing: -0.035em;
    }
    .inspector, .install-bar, .agent-detail-box, .examples-callout {
      border-radius: 4px;
    }
    `;
  } else if (slug === "tactile") {
    extraStructural = `
    .inspector, .examples-callout, .agent-detail-box, .world-slot {
      border-radius: 18px;
    }
    .tab-btn, .mode-btn, .style-edition-link, .filter-btn, .agent-chip, .examples-chip, .btn-primary, .examples-cta {
      border-radius: 10px;
    }
    `;
  }

  const baseTheme = defaultIsDark ? dark : light;
  const mediaRule = defaultIsDark
    ? `@media (prefers-color-scheme: light) { :root:not([data-theme="dark"]) { ${tokenBlock(light, false)} } }`
    : `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ${tokenBlock(dark, true)} } }`;

  return `  <style id="edition-style">
    /* Edition preset: ${style.name} (${slug}) */
    :root {
      color-scheme: ${defaultIsDark ? "dark light" : "light dark"};
      ${tokenBlock(baseTheme, defaultIsDark)}
    }
    ${mediaRule}
    :root[data-theme="light"] {
      ${tokenBlock(light, false)}
    }
    :root[data-theme="dark"] {
      ${tokenBlock(dark, true)}
    }
    ${extraStructural}
  </style>`;
}

function buildStyleNav(currentSlug) {
  const order = ["swiss", "materialyou", "monochrome", "hig", "terminal", "tactile"];
  const items = order
    .map((slug) => {
      const label = STYLE_LABELS[slug];
      const href = slug === "swiss" ? "../../" : `../${slug}/`;
      const currentAttr = slug === currentSlug ? ' aria-current="page"' : "";
      return `        <a class="style-edition-link" href="${href}"${currentAttr}>${label}</a>`;
    })
    .join("\n");

  return `  <nav class="style-edition-bar" aria-label="Landing page style editions">
    <div class="container style-edition-inner">
      <span class="style-edition-label">Page style</span>
      <div class="style-edition-links">
${items}
      </div>
    </div>
  </nav>`;
}

const source = fs.readFileSync(SRC_HTML, "utf8");
const stylesData = JSON.parse(fs.readFileSync(STYLES_JSON, "utf8")).styles;

for (const style of stylesData) {
  const slug = style.slug;
  const outDir = path.join(OUT_BASE, slug);
  fs.mkdirSync(outDir, { recursive: true });

  let html = source;

  // Update <title> cleanly
  html = html.replace(
    /<title>.*?<\/title>/,
    `<title>idnd — ${style.name} Edition</title>`
  );

  // Swap Google Fonts <link> for this style (or remove if pure system fonts like hig)
  const fontUrl = FONT_LINKS[slug];
  html = html.replace(
    /<link href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]+" rel="stylesheet">/,
    fontUrl ? `<link href="${fontUrl}" rel="stylesheet">` : ""
  );

  // Rewrite relative asset/example/nav links from root `site/` to `site/styles/<slug>/`
  html = html
    .replaceAll('href="examples/', 'href="../../examples/')
    .replaceAll('href="assets/', 'href="../../assets/')
    .replaceAll('src="assets/', 'src="../../assets/')
    .replaceAll('href="#top"', 'href="#top"');

  // Replace style-edition-bar with active slug & relative hrefs
  html = html.replace(
    /  <nav class="style-edition-bar" aria-label="Landing page style editions">[\s\S]*?<\/nav>/,
    buildStyleNav(slug)
  );

  // If terminal defaults dark, mark initial theme cleanly so theme toggle label reads "Light"
  if (slug === "terminal") {
    html = html.replace('<html lang="en">', '<html lang="en" data-theme="dark">');
  }

  // Inject edition CSS overrides right before </head>
  if (slug !== "swiss") {
    html = html.replace("</head>", `${buildOverrideCss(style)}\n</head>`);
  }

  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
}

console.log(`Generated ${stylesData.length} style editions under site/styles/`);
