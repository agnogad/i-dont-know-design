#!/usr/bin/env node
// Anti-convergence composition dealer. Picks macrostructures, not palettes.
// Uses the same .idnd/log.json as world.mjs so consecutive builds never repeat
// either the same world or the same page shape.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readLog } from "./world.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHAPES_PATH = path.resolve(__dirname, "../references/shapes.json");

export function loadShapes() {
  const raw = JSON.parse(fs.readFileSync(SHAPES_PATH, "utf8"));
  return raw.shapes || [];
}

export function dealShapes({ mode = null, prompt = "", logPath = null, count = 3 } = {}) {
  const shapes = loadShapes();
  const safeCount = Math.max(1, Math.min(6, Number.isFinite(count) ? Math.floor(count) : 3));
  const recent = readLog(logPath).slice(0, 3);
  const excluded = new Set(recent.map((entry) => entry.shape).filter(Boolean));

  const tokens = prompt
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 3);

  const ranked = shapes
    .filter((shape) => !excluded.has(shape.slug))
    .map((shape, index) => {
      let score = 0;
      if (mode && shape.modes.includes(mode)) score += 4;
      for (const token of tokens) {
        if (shape.jobs.some((job) => job.includes(token) || token.includes(job))) score += 2;
        if (shape.slug.includes(token) || shape.name.toLowerCase().includes(token)) score += 3;
        if (shape.signature.toLowerCase().includes(token)) score += 1;
      }
      return { shape, score, tie: (index * 11 + prompt.length) % 17 };
    })
    .sort((a, b) => b.score - a.score || a.tie - b.tie);

  const picked = [];
  const usedPostures = new Set();
  const usedLayouts = new Set();
  const usedNavs = new Set();
  const pickPass = (predicate) => {
    for (const candidate of ranked) {
      if (picked.length >= safeCount) break;
      if (picked.some((p) => p.slug === candidate.shape.slug)) continue;
      if (predicate(candidate)) {
        picked.push(candidate.shape);
        usedPostures.add(candidate.shape.posture);
        if (candidate.shape.heroLayout) usedLayouts.add(candidate.shape.heroLayout);
        usedNavs.add(candidate.shape.nav);
      }
    }
  };
  // Diversity first: distinct hero posture + layout geometry, then distinct nav, then mode fit.
  pickPass((c) => !usedPostures.has(c.shape.posture) && !usedLayouts.has(c.shape.heroLayout));
  pickPass((c) => !usedPostures.has(c.shape.posture));
  pickPass((c) => !usedLayouts.has(c.shape.heroLayout));
  pickPass((c) => !usedNavs.has(c.shape.nav));
  pickPass(() => true);

  return {
    mode: mode || "any",
    excluded: [...excluded],
    dealt: picked
  };
}

function printShape(shape) {
  return [
    `${shape.slug} — ${shape.name} [${shape.modes.join(", ")}]`,
    `  Hero: ${shape.posture} · Layout: ${shape.heroLayout || "default"} · Nav: ${shape.nav}`,
    `  First screen: ${shape.firstSection}`,
    `  Signature: ${shape.signature}`,
    `  Sections: ${shape.sections.join(" · ")}`,
    `  Avoid: ${shape.avoid}`,
    ...(shape.forbid ? [`  Forbid: ${shape.forbid}`] : [])
  ].join("\n");
}

function parseArgs(argv) {
  const [verb, ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i].startsWith("--")) {
      const key = rest[i].slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    }
  }
  return { verb, flags, positional: rest.filter((arg) => !arg.startsWith("--") && !Object.values(flags).includes(arg)) };
}

function main() {
  const { verb, flags, positional } = parseArgs(process.argv.slice(2));
  if (!verb || verb === "--help" || verb === "-h" || verb === "help") {
    console.log([
      "idnd shape — anti-convergence composition dealer",
      "",
      "Usage:",
      "  node shape.mjs list [--mode <mode>] [--json]",
      "  node shape.mjs show <slug> [--json]",
      "  node shape.mjs deal [--mode <mode>] [--prompt <text>] [--log <path>] [--json]",
      "",
      "Modes: marketing, app, docs, showcase, component"
    ].join("\n"));
    return;
  }

  if (verb === "list") {
    const shapes = loadShapes().filter((s) => !flags.mode || s.modes.includes(flags.mode));
    if (flags.json) console.log(JSON.stringify(shapes, null, 2));
    else console.log(shapes.map((s) => `${s.slug.padEnd(18)} ${s.name} [${s.modes.join(", ")}]`).join("\n"));
    return;
  }

  if (verb === "show") {
    const shape = loadShapes().find((s) => s.slug === positional[0]);
    if (!shape) {
      console.error(`Unknown shape "${positional[0]}". Run "node shape.mjs list" to see all slugs.`);
      process.exitCode = 1;
      return;
    }
    console.log(flags.json ? JSON.stringify(shape, null, 2) : printShape(shape));
    return;
  }

  if (verb === "deal") {
    const result = dealShapes({
      mode: flags.mode || null,
      prompt: flags.prompt || "",
      logPath: flags.log || null,
      count: flags.count ? Number(flags.count) : 3
    });
    if (flags.json) console.log(JSON.stringify(result, null, 2));
    else {
      console.log(`Mode: ${result.mode}${result.excluded.length ? ` · excluded by log: ${result.excluded.join(", ")}` : ""}`);
      console.log(result.dealt.map(printShape).join("\n\n"));
    }
    return;
  }

  console.error(`Unknown verb: ${verb}`);
  process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
