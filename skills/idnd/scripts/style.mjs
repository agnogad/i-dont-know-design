#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STYLES_PATH = path.resolve(__dirname, "../references/styles.json");

export function loadStyles() {
  const raw = JSON.parse(fs.readFileSync(STYLES_PATH, "utf8"));
  return raw.styles || [];
}

export function resolveStyle(query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  const styles = loadStyles();
  return (
    styles.find((s) => s.slug === q) ||
    styles.find((s) => (s.aliases || []).includes(q)) ||
    null
  );
}

function parseArgs(argv) {
  const first = argv[0];
  if (first === "--help" || first === "-h") return { sub: "help" };
  const sub = first || "list";
  const opts = { sub, positional: [], json: false, platform: null };
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opts.json = true;
    else if (a === "--help" || a === "-h") opts.sub = "help";
    else if (a === "--platform" && argv[i + 1]) opts.platform = argv[++i].toLowerCase();
    else if (!a.startsWith("-")) opts.positional.push(a);
  }
  return opts;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.sub === "help") {
    console.log("Usage: node style.mjs <list|show <slug-or-alias>> [--platform <web|android|ios|...>] [--json]");
    process.exit(0);
  }

  if (opts.sub === "list") {
    let styles = loadStyles();
    if (opts.platform) {
      styles = styles.filter((s) => (s.platforms || []).includes(opts.platform));
    }
    if (opts.json) {
      console.log(JSON.stringify(styles, null, 2));
    } else {
      for (const s of styles) {
        const plat = (s.platforms || []).join(",");
        console.log(`${s.slug.padEnd(14)} [${plat.padEnd(28)}] ${s.name} — ${s.tagline}`);
      }
    }
    process.exit(0);
  }

  if (opts.sub === "show") {
    const target = opts.positional[0];
    const found = resolveStyle(target);
    if (!found) {
      const valid = loadStyles().map((s) => s.slug).join(", ");
      console.error(`Unknown style "${target || "(none)"}". Available styles: ${valid}`);
      process.exit(1);
    }
    console.log(JSON.stringify(found, null, 2));
    process.exit(0);
  }

  console.error(`Unknown subcommand "${opts.sub}". Use: list, show`);
  process.exit(1);
}
