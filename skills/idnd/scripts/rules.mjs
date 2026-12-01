// Rule catalog for idnd static UI/UX detector.
// Tiers: "floor" (never waivable) | "reflex" (waivable on the record).
// Stacks: "web" (html/jsx/tsx/vue/svelte/astro/js/ts), "css", "swift", "kotlin", "dart", "xml", "all".
// Platforms: "web", "mobile", "universal", "all".

// Match full-color pictographic emojis while excluding plain typographic marks like ✓, ✕, ★, →
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2702}-\u{270B}\u{2728}\u{274C}\u{274E}\u{2753}-\u{2755}\u{2757}\u{2764}]/u;
const MARKUP_EXTS = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);

function extractClassStrings(line) {
  const results = [];
  const re = /\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g;
  let m;
  while ((m = re.exec(line)) !== null) {
    results.push(m[1] ?? m[2] ?? m[3] ?? "");
  }
  return results;
}

function detectNestedCards(lines) {
  const hits = [];
  const stack = []; // { tag: string, isCard: boolean }
  const tokenRe = /<(\/)?(div|section|article|aside|main|Card|ElevatedCard|OutlinedCard|Panel)\b([^>]*)>/g;

  lines.forEach((line, idx) => {
    let m;
    while ((m = tokenRe.exec(line)) !== null) {
      const isClose = Boolean(m[1]);
      const tag = m[2];
      const attrs = m[3] || "";
      const isSelfClose = /\/\s*$/.test(attrs);

      if (isClose) {
        for (let s = stack.length - 1; s >= 0; s--) {
          if (stack[s].tag === tag) {
            stack.splice(s, 1);
            break;
          }
        }
        continue;
      }

      const isCardTag = tag === "Card" || tag === "ElevatedCard" || tag === "OutlinedCard" || tag === "Panel";
      const classAttr = attrs.match(/\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)')/);
      const classTokens = classAttr ? (classAttr[1] ?? classAttr[2] ?? "").trim().split(/\s+/) : [];
      const hasCardClass = classTokens.some(
        (tok) => tok === "card" || tok === "panel" || tok === "tile" || /^[a-z0-9-]+-(?:card|panel)$/.test(tok)
      );
      const isCard = isCardTag || hasCardClass;

      if (isCard && stack.some((entry) => entry.isCard)) {
        hits.push({ line: idx + 1, snippet: line.trim() });
      }
      if (!isSelfClose) {
        stack.push({ tag, isCard });
      }
    }
  });
  return hits;
}

const KNOWN_WEBFONTS = [
  "Geist",
  "Geist Mono",
  "Bricolage Grotesque",
  "Instrument Sans",
  "Archivo",
  "Sora",
  "DM Sans",
  "Plus Jakarta Sans",
  "Source Serif 4",
  "Figtree",
  "Syne",
  "Barlow Condensed",
  "IBM Plex Sans",
  "IBM Plex Mono",
  "JetBrains Mono",
  "Space Grotesk",
  "Playfair Display",
  "Fraunces",
  "Poppins"
];

const WEBFONT_DECL_RE = new RegExp(
  `(?:font-family|--font-[a-z0-9-]+)\\s*:[^;\\n]*["']?\\b(?:${KNOWN_WEBFONTS.join("|")})\\b`,
  "i"
);

export const RULES = [
  // --- FLOOR: Accessibility & Input ---
  {
    id: "clickable-div",
    tier: "floor",
    category: "accessibility",
    stacks: ["web"],
    platforms: ["web", "universal", "all"],
    message: "Click handler on a non-interactive element (div/span/article). Keyboard and screen-reader users cannot reach it.",
    fix: "Use a real <button type=\"button\"> for actions or <a href> for navigation.",
    detect: ({ lines, ext }) => {
      if (!MARKUP_EXTS.has(ext)) return [];
      const hits = [];
      const re = /<(div|span|article|section|li|p)\b[^>]*(?:onClick|@click|v-on:click|on:click|\(click\)|onclick)\s*=/;
      lines.forEach((line, idx) => {
        if (re.test(line) && !/role\s*=\s*["'](button|link|tab|menuitem)["']/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "focus-removed",
    tier: "floor",
    category: "accessibility",
    stacks: ["web", "css"],
    platforms: ["web", "universal", "all"],
    message: "Focus outline removed without a visible replacement.",
    fix: "Keep an instant :focus-visible ring (2px outline/ring with >= 3:1 contrast).",
    detect: ({ lines }) => {
      const hits = [];
      const cssRe = /outline\s*:\s*(?:none|0)\b/i;
      const twRe = /\bfocus:outline-none\b/;
      lines.forEach((line, idx) => {
        if (cssRe.test(line)) {
          // Stay strictly within the same CSS rule block ({ ... })
          let start = idx;
          while (start > 0 && !lines[start].includes("{") && !lines[start - 1].includes("}")) {
            start -= 1;
          }
          let end = idx;
          while (end < lines.length - 1 && !lines[end].includes("}")) {
            end += 1;
          }
          const blockText = lines.slice(start, end + 1).join("\n");
          if (!/box-shadow|outline-color|outline-offset|\bring\b|border-color/.test(blockText)) {
            hits.push({ line: idx + 1, snippet: line.trim() });
          }
        } else if (twRe.test(line) && !/focus(?:-visible)?:ring/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "zoom-disabled",
    tier: "floor",
    category: "accessibility",
    stacks: ["web"],
    platforms: ["web", "universal", "all"],
    message: "Browser pinch-zoom is disabled in viewport meta.",
    fix: "Remove user-scalable=no and maximum-scale=1. Set mobile input font-size to >= 16px instead.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0)?\b/i;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "img-no-alt",
    tier: "floor",
    category: "accessibility",
    stacks: ["web"],
    platforms: ["web", "universal", "all"],
    message: "Image tag is missing an alt attribute.",
    fix: "Add descriptive alt text for content images, or alt=\"\" for purely decorative images.",
    detect: ({ lines, ext }) => {
      if (!MARKUP_EXTS.has(ext)) return [];
      const hits = [];
      const re = /<(?:img|Image|NuxtImg|v-img|VImg|ion-img|IonImg)\b[^>]*>/;
      lines.forEach((line, idx) => {
        const match = line.match(re);
        if (match && !/\b(?:alt|:alt|aria-label)\s*=/.test(match[0])) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "placeholder-label",
    tier: "floor",
    category: "accessibility",
    stacks: ["web"],
    platforms: ["web", "universal", "all"],
    message: "Input appears to rely on placeholder as its only label.",
    fix: "Pair every input with a visible <label> or aria-label / aria-labelledby.",
    detect: ({ lines, content, ext }) => {
      if (!MARKUP_EXTS.has(ext)) return [];
      if (/<label\b/i.test(content)) return [];
      const hits = [];
      const re = /<(?:input|textarea)\b[^>]*placeholder\s*=/i;
      lines.forEach((line, idx) => {
        if (re.test(line) && !/aria-label|aria-labelledby|type\s*=\s*["']hidden["']/i.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "fixed-text-size",
    tier: "floor",
    category: "accessibility",
    stacks: ["swift", "kotlin", "dart", "xml", "web"],
    platforms: ["mobile", "universal", "all"],
    message: "Text ignores the user's dynamic font size setting.",
    fix: "Use Dynamic Type / relativeTo: (SwiftUI), sp units (Android), MediaQuery textScaler (Flutter), or allowFontScaling={true} (RN).",
    detect: ({ lines, ext }) => {
      const hits = [];
      lines.forEach((line, idx) => {
        if (ext === ".swift" && /\.font\(\.system\(size:\s*\d+/.test(line) && !/relativeTo:/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        } else if (ext === ".xml" && /android:textSize\s*=\s*"\d+(?:\.\d+)?dp"/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        } else if (ext === ".kt" && /fontSize\s*=\s*\d+(?:\.\d+)?\.dp\b/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        } else if (ext === ".dart" && /textScaleFactor\s*:\s*1(?:\.0)?\b|TextScaler\.noScaling/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        } else if ([".jsx", ".tsx", ".js", ".ts"].includes(ext) && /allowFontScaling\s*=\s*\{?\s*false/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "safe-area-off",
    tier: "floor",
    category: "native-fit",
    stacks: ["swift"],
    platforms: ["mobile", "universal", "all"],
    message: "Content ignores safe area insets and may collide with the notch or home indicator.",
    fix: "Apply .ignoresSafeArea() to backgrounds only, not interactive content containers.",
    detect: ({ lines, ext }) => {
      if (ext !== ".swift") return [];
      const hits = [];
      const bgGuard = /Color(?:\.|\()|background|LinearGradient|Rectangle|Material/i;
      lines.forEach((line, idx) => {
        if (/\.ignoresSafeArea\(/.test(line)) {
          const contextWindow = lines.slice(Math.max(0, idx - 2), idx + 1).join("\n");
          if (!bgGuard.test(contextWindow)) {
            hits.push({ line: idx + 1, snippet: line.trim() });
          }
        }
      });
      return hits;
    }
  },
  {
    id: "back-gesture",
    tier: "floor",
    category: "native-fit",
    stacks: ["swift", "kotlin", "dart", "web"],
    platforms: ["mobile", "universal", "all"],
    message: "Native back gesture or system back handling is disabled or uses a deprecated override.",
    fix: "Keep edge-swipe back (iOS) and predictive back (Android). Only intercept to guard real unsaved data.",
    detect: ({ lines, ext }) => {
      const hits = [];
      lines.forEach((line, idx) => {
        if (ext === ".swift" && /\.navigationBarBackButtonHidden\(\s*true\s*\)/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        } else if (ext === ".kt" && /override\s+fun\s+onBackPressed\s*\(/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        } else if (ext === ".dart" && /\bWillPopScope\b/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        } else if ([".jsx", ".tsx", ".js", ".ts"].includes(ext) && /gestureEnabled\s*:\s*false/.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "keyboard-cover",
    tier: "floor",
    category: "interaction",
    stacks: ["web"],
    platforms: ["mobile", "universal"],
    message: "React Native screen has a TextInput without KeyboardAvoidingView or keyboard inset handling.",
    fix: "Wrap form screens in KeyboardAvoidingView / KeyboardAwareScrollView and set keyboardShouldPersistTaps=\"handled\".",
    detect: ({ content, lines, ext }) => {
      if (![".jsx", ".tsx", ".js", ".ts"].includes(ext)) return [];
      if (!/<TextInput\b/.test(content)) return [];
      if (/KeyboardAvoidingView|KeyboardAwareScrollView|automaticallyAdjustKeyboardInsets|useKeyboardHandler/.test(content)) {
        return [];
      }
      const idx = lines.findIndex((l) => /<TextInput\b/.test(l));
      return idx >= 0 ? [{ line: idx + 1, snippet: lines[idx].trim() }] : [];
    }
  },

  // --- FLOOR: Motion & Layout ---
  {
    id: "transition-all",
    tier: "floor",
    category: "motion",
    stacks: ["web", "css"],
    platforms: ["web", "universal", "all"],
    message: "transition: all / transition-all animates layout properties and causes jank.",
    fix: "Name specific properties: transition-colors or transition-[transform,opacity].",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\btransition-all\b|transition\s*:\s*all\b/i;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "reduced-motion",
    tier: "floor",
    category: "motion",
    stacks: ["web", "css"],
    platforms: ["web", "universal", "all"],
    message: "Custom animations defined without a prefers-reduced-motion fallback.",
    fix: "Add @media (prefers-reduced-motion: reduce) or Tailwind motion-reduce: variants.",
    detect: ({ content, lines }) => {
      const hasAnim = /@keyframes\b|\banimate-(?:bounce|spin|ping|pulse)\b/.test(content);
      if (!hasAnim) return [];
      const hasGuard = /prefers-reduced-motion|motion-reduce:|useReducedMotion|AccessibilityInfo/.test(content);
      if (hasGuard) return [];
      const idx = lines.findIndex((l) => /@keyframes\b|\banimate-(?:bounce|spin|ping|pulse)\b/.test(l));
      return idx >= 0 ? [{ line: idx + 1, snippet: lines[idx].trim() }] : [];
    }
  },

  // --- FLOOR: Honesty & Hard Slop Bans ---
  {
    id: "slop-gradient",
    tier: "floor",
    category: "looks-generated",
    stacks: ["all"],
    platforms: ["all"],
    message: "Purple, indigo, or violet-to-blue/pink gradient — classic AI default palette.",
    fix: "Use a flat surface from your theme tokens. Keep only if it is an intentional brand asset recorded in .idnd/project.md.",
    detect: ({ lines }) => {
      const hits = [];
      const twRe = /bg-(?:gradient|linear)-to-\w+[^"'`]*(?:from-(?:purple|violet|indigo|fuchsia)-\d+[^"'`]*to-(?:blue|pink|purple|violet|indigo|cyan|fuchsia)-\d+|from-(?:blue|pink)-\d+[^"'`]*to-(?:purple|violet|indigo)-\d+)/;
      const cssRe = /linear-gradient\([^)]*(?:(?:#(?:6366f1|7c3aed|8b5cf6|a855f7|9333ea|ec4899|4f46e5)|purple|violet|indigo)[^)]*(?:#(?:3b82f6|06b6d4|ec4899|8b5cf6|a855f7|6366f1)|blue|pink|cyan|fuchsia)|(?:#(?:3b82f6|06b6d4|ec4899)|blue|pink|cyan)[^)]*(?:#(?:6366f1|7c3aed|8b5cf6|a855f7|9333ea|4f46e5)|purple|violet|indigo))/i;
      const nativeRe = /(?:LinearGradient|Brush\.linearGradient)\([^)]*(?:\.purple|\.indigo|Colors\.purple|Colors\.deepPurple|Purple(?:40|80)|Color\(0xFF(?:6366F1|7C3AED|8B5CF6|A855F7)\))/i;
      lines.forEach((line, idx) => {
        if (twRe.test(line) || cssRe.test(line) || nativeRe.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "gradient-text",
    tier: "floor",
    category: "looks-generated",
    stacks: ["web", "css"],
    platforms: ["all"],
    message: "Gradient-filled text reduces legibility and reads immediately as AI-generated.",
    fix: "Use solid ink from your theme tokens; emphasize with size or weight instead.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\bbg-clip-text\b|-webkit-background-clip\s*:\s*text|background-clip\s*:\s*text/i;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "nested-cards",
    tier: "floor",
    category: "looks-generated",
    stacks: ["web"],
    platforms: ["all"],
    message: "Card nested inside another card creates visual clutter.",
    fix: "Keep one container level; separate inner groups with spacing, a hairline, or a list.",
    detect: ({ lines, ext }) => (MARKUP_EXTS.has(ext) ? detectNestedCards(lines) : [])
  },
  {
    id: "emoji-icon",
    tier: "floor",
    category: "looks-generated",
    stacks: ["all"],
    platforms: ["all"],
    message: "Emoji used in interface markup/text instead of a real icon system.",
    fix: "Replace with one consistent icon set (Lucide, SF Symbols, Material Symbols) or remove it.",
    detect: ({ lines }) => {
      const hits = [];
      lines.forEach((line, idx) => {
        if (/^\s*(?:\/\/|\/\*|\*|#|<!--)/.test(line)) return;
        if (EMOJI_RE.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "unverified-claim",
    tier: "floor",
    category: "truthfulness",
    stacks: ["all"],
    platforms: ["all"],
    message: "Likely invented social proof or speed claim (e.g., 'Trusted by 10,000+ teams', '10x faster').",
    fix: "Use only real, user-supplied figures with a source, or remove the claim completely.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\b(?:trusted|loved|used)\s+by\s+\d[\d,.+kKmM]*\s*(?:\+)?\s*(?:teams|users|companies|developers|customers)\b|\b10x\s+faster\b|\b99\.99%\s+uptime\b/i;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "invented-stat",
    tier: "floor",
    category: "truthfulness",
    stacks: ["all"],
    platforms: ["all"],
    message: "Placeholder/fabricated demo metric detected (e.g., 123,456, Jane Doe, or [X]).",
    fix: "Bind real data, or mark illustrative sample values clearly and ask the user for real figures.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /(?:\$123,456|\b123,456\b|\bJane Doe\b|\bJohn Doe\b|\bAcme Corp\b|\[X\])/i;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "oops-error",
    tier: "floor",
    category: "copy",
    stacks: ["all"],
    platforms: ["all"],
    message: "Unhelpful 'Oops' or generic 'Something went wrong' message without cause or recovery.",
    fix: "State what failed in plain product words and give a concrete next step (e.g., Retry).",
    detect: ({ lines }) => {
      const hits = [];
      const re = /(?<![a-z0-9-])oops(?![a-z0-9-])|\bsomething went wrong\b|\ban unexpected error occurred\b/i;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "unloaded-font",
    tier: "floor",
    category: "looks-generated",
    stacks: ["web"],
    platforms: ["web", "universal", "all"],
    message: "CSS declares a named webfont without loading it via <link>, @import, or @font-face.",
    fix: "Include the Google Fonts <link> or @font-face in the document, or use an explicit system font stack.",
    detect: ({ content, lines, ext }) => {
      if (ext !== ".html" && ext !== ".htm") return [];
      const hasLoader =
        /<link[^>]+(?:fonts\.googleapis\.com|fonts\.bunny\.net|use\.typekit\.net|fonts\.gstatic)/i.test(content) ||
        /@import\s+(?:url\(|["'])/i.test(content) ||
        /@font-face\b/i.test(content) ||
        /\.woff2?\b/i.test(content);
      if (hasLoader) return [];
      const hits = [];
      lines.forEach((line, idx) => {
        if (WEBFONT_DECL_RE.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "debug-chrome-leak",
    tier: "floor",
    category: "truthfulness",
    stacks: ["web", "swift", "kotlin", "dart"],
    platforms: ["all"],
    message: "Compliance or debug UI label ('Preview state', 'Sample view', 'Sample timetable') leaked into product chrome.",
    fix: "Wire states to real search/filter/refresh actions and move illustrative-data notes to the footer or closing summary.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /(?:>|["'`])\s*(?:Preview state:?|Sample view|Sample timetable|Demo mode|Test state)\s*(?:<|["'`])|aria-label\s*=\s*["']Preview state["']/i;
      lines.forEach((line, idx) => {
        if (/^\s*(?:\/\/|\/\*|\*|#|<!--)/.test(line)) return;
        if (/<(?:title|meta)\b/i.test(line)) return;
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },

  // --- REFLEX: Waivable Model Defaults ---
  {
    id: "template-theme",
    tier: "reflex",
    category: "looks-generated",
    stacks: ["dart", "kotlin", "web"],
    platforms: ["all"],
    message: "Starter project template color left as the app theme (e.g., Colors.deepPurple, Purple40).",
    fix: "Replace with your product's own semantic palette tokens.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\bColors\.deepPurple\b|\bPurple40\b|\bPurple80\b|\bPurpleGrey40\b/;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "glow-shadow",
    tier: "reflex",
    category: "looks-generated",
    stacks: ["web", "css"],
    platforms: ["all"],
    message: "Colored zero-offset glow shadow used as decoration.",
    fix: "Use neutral depth (surface lightness steps, hairlines, or soft offset neutral shadows).",
    detect: ({ lines }) => {
      const hits = [];
      const re = /shadow-\[0_0_\d+px_rgba\(|box-shadow\s*:\s*0\s+0\s+\d+px[^;]*(?:rgba?\(|oklch\(|hsl\(|#)/i;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "glass-everywhere",
    tier: "reflex",
    category: "looks-generated",
    stacks: ["web", "css"],
    platforms: ["all"],
    minHitsPerFile: 3,
    message: "Backdrop blur/glass repeated across many surfaces in a single file.",
    fix: "Keep glass for floating bars/sheets; make content surfaces solid and legible.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\bbackdrop-blur(?:-|\b)|backdrop-filter\s*:\s*blur\(/i;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "sparkle-icon",
    tier: "reflex",
    category: "looks-generated",
    stacks: ["all"],
    platforms: ["all"],
    message: "Sparkle icon used as generic AI decoration.",
    fix: "Use an icon that describes the real action, or a plain text label.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\b(?:Sparkles|Sparkle|WandSparkles|auto_awesome|sparkles)\b|✨/;
      lines.forEach((line, idx) => {
        if (/^\s*(?:\/\/|\/\*|\*|#|<!--)/.test(line)) return;
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "status-dot",
    tier: "reflex",
    category: "looks-generated",
    stacks: ["web", "css"],
    platforms: ["all"],
    message: "Small colored decorative dot beside a label (new AI default tell).",
    fix: "Keep only if it represents a real live status paired with text/shape; otherwise remove it.",
    detect: ({ lines }) => {
      const hits = [];
      const sizeRe = /\b(?:w|h|size)-(?:1|1\.5|2|2\.5)\b/;
      const roundRe = /\brounded-full\b/;
      const colorRe = /\bbg-(?:emerald|green|blue|purple|violet|indigo|amber|red|rose|cyan|pink)-\d{3}\b/;
      lines.forEach((line, idx) => {
        if (/<span\b/i.test(line)) {
          const classes = extractClassStrings(line);
          if (classes.some((c) => sizeRe.test(c) && roundRe.test(c) && colorRe.test(c))) {
            hits.push({ line: idx + 1, snippet: line.trim() });
            return;
          }
        }
        if (/content\s*:\s*["']{2}/.test(line)) {
          let start = idx;
          while (start > 0 && !lines[start].includes("{") && !lines[start - 1].includes("}")) start -= 1;
          let end = idx;
          while (end < lines.length - 1 && !lines[end].includes("}")) end += 1;
          const blockText = lines.slice(start, end + 1).join("\n");
          if (
            /width\s*:\s*(?:[4-9]|10)px/i.test(blockText) &&
            /height\s*:\s*(?:[4-9]|10)px/i.test(blockText) &&
            /background(?:-color)?\s*:/i.test(blockText)
          ) {
            hits.push({ line: idx + 1, snippet: line.trim() });
          }
        }
      });
      return hits;
    }
  },
  {
    id: "middle-dot-meta",
    tier: "reflex",
    category: "looks-generated",
    stacks: ["web"],
    platforms: ["all"],
    message: "Middle-dot metadata chain (A · B · C) used as eyebrow or filler strip.",
    fix: "Let the heading state the subject directly, or use a structured list/definition table for real metadata.",
    detect: ({ lines, ext }) => {
      if (!MARKUP_EXTS.has(ext)) return [];
      const hits = [];
      const re = />[^<>·\n]{2,40}\s*(?:·|&middot;)\s*[^<>·\n]{2,40}\s*(?:·|&middot;)\s*[^<>·\n]{2,40}</;
      let inStyleOrScript = false;
      lines.forEach((line, idx) => {
        if (/<(?:style|script)\b/i.test(line) && !/<\/(?:style|script)>/i.test(line)) {
          inStyleOrScript = true;
        }
        if (inStyleOrScript) {
          if (/<\/(?:style|script)>/i.test(line)) inStyleOrScript = false;
          return;
        }
        if (/^\s*(?:\/\/|\/\*|\*|#|<!--)/.test(line)) return;
        if (/<(?:title|meta|code|pre)\b/i.test(line)) return;
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "tracked-caps-label",
    tier: "reflex",
    category: "looks-generated",
    stacks: ["web", "css"],
    platforms: ["all"],
    message: "Small uppercase wide-tracked eyebrow label — classic AI template tell.",
    fix: "Use sentence case in the body font (one step smaller, tracking 0), or delete the eyebrow and let the heading speak.",
    detect: ({ lines }) => {
      const hits = [];
      const twRe = /\buppercase\b[^"'`]*\btracking-(?:wider|widest)\b|\btracking-(?:wider|widest)\b[^"'`]*\buppercase\b/;
      const cssRe = /text-transform\s*:\s*uppercase[^}]*letter-spacing\s*:\s*0?\.(?:0[5-9]|[1-9])/i;
      lines.forEach((line, idx) => {
        if (twRe.test(line) || cssRe.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "icon-tile",
    tier: "reflex",
    category: "looks-generated",
    stacks: ["web"],
    platforms: ["all"],
    message: "Icon trapped inside a tinted rounded square (new AI default for every card/row).",
    fix: "Place the icon inline in the text color, or drop it.",
    detect: ({ lines }) => {
      const hits = [];
      const boxRe = /\b(?:w-(?:8|9|10|11|12)|size-(?:8|9|10|11|12))\b/;
      const roundRe = /\brounded-(?:md|lg|xl)\b/;
      const tintRe = /\bbg-(?:blue|indigo|purple|violet|emerald|amber|rose|pink|teal|cyan|slate|zinc)-\d{2,3}(?:\/\d+)?\b/;
      const flexRe = /\b(?:inline-)?flex\b/;
      lines.forEach((line, idx) => {
        const classes = extractClassStrings(line);
        if (classes.some((c) => boxRe.test(c) && roundRe.test(c) && tintRe.test(c) && flexRe.test(c))) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "drawer-nav",
    tier: "reflex",
    category: "native-fit",
    stacks: ["swift", "kotlin", "dart", "web"],
    platforms: ["mobile", "universal"],
    message: "Navigation drawer / hamburger menu detected on a mobile app.",
    fix: "Use bottom tabs for 3–5 peer destinations; reserve drawers for secondary trees or wide-screen rails.",
    detect: ({ lines, ext }) => {
      const hits = [];
      const re = /\b(?:createDrawerNavigator|ModalNavigationDrawer|DrawerLayout)\b/;
      const dartRe = /\bdrawer\s*:\s*(?:const\s+)?(?:Navigation)?Drawer\b/;
      lines.forEach((line, idx) => {
        if (re.test(line) || (ext === ".dart" && dartRe.test(line))) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "hover-only",
    tier: "reflex",
    category: "native-fit",
    stacks: ["web", "css"],
    platforms: ["mobile"],
    message: "Hover-dependent interaction in a mobile/touch project.",
    fix: "Make controls visible without hover or guard with @media (hover: hover).",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\bonMouseEnter\b|\bonMouseOver\b|\bgroup-hover:opacity-100\b/;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "hover-scale",
    tier: "reflex",
    category: "motion",
    stacks: ["web", "css"],
    platforms: ["all"],
    message: "Cards or containers scaling up on hover.",
    fix: "Use a subtle color/surface shift on hover; keep scale for a tiny press-down on buttons (0.98).",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\bhover:scale-(?:105|110|\[1\.0)/;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "decorative-pulse",
    tier: "reflex",
    category: "motion",
    stacks: ["web", "css"],
    platforms: ["all"],
    message: "Continuous animate-pulse / animate-ping on a non-skeleton element.",
    fix: "Reserve pulsing for genuine loading skeletons or real live indicators; remove looping motion elsewhere.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\banimate-(?:pulse|ping|bounce)\b/;
      lines.forEach((line, idx) => {
        if (re.test(line) && !/skeleton|loading|placeholder/i.test(line)) {
          hits.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return hits;
    }
  },
  {
    id: "buzzword-copy",
    tier: "reflex",
    category: "copy",
    stacks: ["all"],
    platforms: ["all"],
    message: "Generic AI marketing buzzword in UI copy.",
    fix: "Replace with plain words explaining what the product actually does.",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\b(?:supercharge|unlock your potential|revolutionize|game-changing|seamless(?:ly)?|elevate your|unleash the power|next-generation|best-in-class)\b/i;
      lines.forEach((line, idx) => {
        if (/^\s*(?:\/\/|\/\*|\*|#|<!--)/.test(line)) return;
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "welcome-back",
    tier: "reflex",
    category: "copy",
    stacks: ["all"],
    platforms: ["all"],
    message: "'Welcome back' greeting spends prime screen space without helping the user act.",
    fix: "Lead with the context or task (e.g., 'Today', 'Orders', 'October 2026').",
    detect: ({ lines }) => {
      const hits = [];
      const re = /\bwelcome back\b/i;
      lines.forEach((line, idx) => {
        if (/^\s*(?:\/\/|\/\*|\*|#|<!--)/.test(line)) return;
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "vague-button",
    tier: "reflex",
    category: "copy",
    stacks: ["web", "swift", "kotlin", "dart"],
    platforms: ["all"],
    message: "Vague button label ('Submit', 'Click here') does not explain what happens.",
    fix: "Use a specific verb + object: 'Save changes', 'Create invoice', 'Book table'.",
    detect: ({ lines }) => {
      const hits = [];
      const re = />\s*(?:Submit|Click here)\s*<\/(?:button|a|Button)>|Text\(\s*["'](?:Submit|Click here)["']\s*\)/i;
      lines.forEach((line, idx) => {
        if (re.test(line)) hits.push({ line: idx + 1, snippet: line.trim() });
      });
      return hits;
    }
  },
  {
    id: "unvirtualized-list",
    tier: "reflex",
    category: "performance",
    stacks: ["web", "dart"],
    platforms: ["mobile", "universal"],
    message: "Plain scroll container mapping items up front instead of a virtualized list.",
    fix: "Use FlatList/FlashList (RN), LazyVStack/List (SwiftUI), LazyColumn (Compose), or ListView.builder (Flutter).",
    detect: ({ content, lines, ext }) => {
      const hits = [];
      if (ext === ".dart" && /\bListView\s*\([\s\S]{0,80}\bchildren\s*:/.test(content) && /\.map\(/.test(content)) {
        const idx = lines.findIndex((l) => /\bListView\s*\(/.test(l));
        if (idx >= 0) hits.push({ line: idx + 1, snippet: lines[idx].trim() });
      } else if ([".jsx", ".tsx", ".js", ".ts"].includes(ext) && /<ScrollView\b/.test(content)) {
        let inScroll = false;
        lines.forEach((line, idx) => {
          if (/<ScrollView\b/.test(line)) inScroll = true;
          if (inScroll && /\.map\s*\(/.test(line)) {
            hits.push({ line: idx + 1, snippet: line.trim() });
          }
          if (/<\/ScrollView>/.test(line)) inScroll = false;
        });
      }
      return hits;
    }
  }
];
