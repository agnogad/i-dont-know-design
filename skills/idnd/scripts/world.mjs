#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORLDS_PATH = path.resolve(__dirname, "../references/worlds.json");

export function loadWorlds() {
  const raw = JSON.parse(fs.readFileSync(WORLDS_PATH, "utf8"));
  return raw.worlds || [];
}

export function readLog(logPath, { strict = false } = {}) {
  if (!logPath || !fs.existsSync(logPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(logPath, "utf8"));
    if (!Array.isArray(parsed)) {
      if (strict) throw new Error(`Log file "${logPath}" must contain a JSON array.`);
      return [];
    }
    return parsed;
  } catch (err) {
    if (strict) {
      throw new Error(`Cannot read corrupt log file "${logPath}": ${err.message}`);
    }
    return [];
  }
}

export function appendLog(logPath, entry) {
  const worlds = loadWorlds();
  const validSlugs = new Set([...worlds.map((w) => w.slug), "custom"]);
  if (!entry.world || !validSlugs.has(entry.world)) {
    throw new Error(`Unknown world "${entry.world}". Valid slugs: ${[...validSlugs].join(", ")}`);
  }
  const existing = readLog(logPath, { strict: true });
  const hasValidScore = typeof entry.score === "number" && Number.isFinite(entry.score);
  const record = {
    timestamp: new Date().toISOString(),
    world: entry.world,
    mode: entry.mode || "unspecified",
    summary: entry.summary || "",
    // shape.mjs reads the same log to rotate macrostructures.
    ...(entry.shape ? { shape: entry.shape } : {}),
    ...(hasValidScore ? { score: entry.score } : {})
  };
  const next = [record, ...existing];
  fs.mkdirSync(path.dirname(path.resolve(logPath)), { recursive: true });
  fs.writeFileSync(logPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return record;
}

function scoreWorld(world, mode, promptTokens) {
  let score = 0;
  if (mode && world.modes.includes(mode)) score += 3;
  for (const token of promptTokens) {
    if (world.bestFor.some((kw) => kw.includes(token) || token.includes(kw))) {
      score += 2;
    }
    if (world.slug.includes(token) || world.name.toLowerCase().includes(token)) {
      score += 4;
    }
  }
  return score;
}

export function dealWorlds({ mode = null, prompt = "", logPath = null, count = 3 } = {}) {
  const safeCount = Math.max(1, Math.min(10, Number.isFinite(count) ? Math.floor(count) : 3));
  const worlds = loadWorlds();
  const recentLogs = readLog(logPath).slice(0, 3);
  const excludedSlugs = new Set(recentLogs.map((entry) => entry.world));

  const promptTokens = prompt
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);

  const eligible = worlds.filter((w) => !excludedSlugs.has(w.slug));
  const pool = eligible.length >= safeCount ? eligible : worlds;

  const ranked = pool
    .map((w, index) => ({
      world: w,
      modeMatch: !mode || w.modes.includes(mode),
      score: scoreWorld(w, mode, promptTokens),
      tie: (index * 7 + prompt.length) % 13
    }))
    .sort((a, b) => Number(b.modeMatch) - Number(a.modeMatch) || b.score - a.score || a.tie - b.tie);

  // Pick top candidate, then favor paper/posture diversity among mode-matching worlds first.
  const picked = [];
  const usedPapers = new Set();
  const usedPostures = new Set();
  const pickPass = (candidates, predicate) => {
    for (const c of candidates) {
      if (picked.length >= safeCount) break;
      if (picked.some((p) => p.slug === c.world.slug)) continue;
      if (predicate(c)) {
        picked.push(c.world);
        usedPapers.add(c.world.paper);
        usedPostures.add(c.world.posture);
      }
    }
  };

  const modeMatched = ranked.filter((c) => c.modeMatch);
  pickPass(modeMatched, () => picked.length === 0);
  pickPass(modeMatched, (c) => !usedPapers.has(c.world.paper));
  pickPass(modeMatched, (c) => !usedPostures.has(c.world.posture));
  pickPass(modeMatched, () => true);
  pickPass(ranked, () => true);

  return {
    mode: mode || "any",
    excluded: [...excludedSlugs],
    dealt: picked
  };
}

function parseArgs(argv) {
  const first = argv[0];
  if (first === "--help" || first === "-h") return { sub: "help" };
  const sub = first || "list";
  const opts = { sub, positional: [], json: false, mode: null, prompt: "", log: null, count: 3, world: null, shape: null, summary: "", score: undefined };
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opts.json = true;
    else if (a === "--help" || a === "-h") opts.sub = "help";
    else if (a === "--mode" && argv[i + 1]) opts.mode = argv[++i];
    else if (a === "--prompt" && argv[i + 1]) opts.prompt = argv[++i];
    else if (a === "--log" && argv[i + 1]) opts.log = argv[++i];
    else if (a === "--count" && argv[i + 1]) opts.count = Number(argv[++i]);
    else if (a === "--world" && argv[i + 1]) opts.world = argv[++i];
    else if (a === "--shape" && argv[i + 1]) opts.shape = argv[++i];
    else if (a === "--summary" && argv[i + 1]) opts.summary = argv[++i];
    else if (a === "--score" && argv[i + 1]) opts.score = Number(argv[++i]);
    else if (!a.startsWith("-")) opts.positional.push(a);
  }
  return opts;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.sub === "help") {
    console.log("Usage: node world.mjs <list|show <slug>|deal|log> [options]");
    process.exit(0);
  }

  if (opts.sub === "list") {
    const worlds = loadWorlds();
    if (opts.json) {
      console.log(JSON.stringify(worlds, null, 2));
    } else {
      for (const w of worlds) {
        console.log(`${w.slug.padEnd(18)} [${w.paper.padEnd(5)}] ${w.name} — ${w.tagline}`);
      }
    }
    process.exit(0);
  }

  if (opts.sub === "show") {
    const slug = opts.positional[0];
    const found = loadWorlds().find((w) => w.slug === slug);
    if (!found) {
      console.error(`Unknown world: ${slug || "(none)"}`);
      process.exit(1);
    }
    console.log(JSON.stringify(found, null, 2));
    process.exit(0);
  }

  if (opts.sub === "deal") {
    const result = dealWorlds({
      mode: opts.mode,
      prompt: opts.prompt,
      logPath: opts.log,
      count: opts.count
    });
    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`Dealt ${result.dealt.length} starter worlds (mode: ${result.mode}${result.excluded.length ? `, skipped recent: ${result.excluded.join(", ")}` : ""}):\n`);
      result.dealt.forEach((w, idx) => {
        console.log(`${idx + 1}. ${w.name} (${w.slug}) [${w.paper} / ${w.posture}]`);
        console.log(`   ${w.tagline}`);
        console.log(`   Palette: paper ${w.palette.paper} · ink ${w.palette.ink} · accent ${w.palette.accent}`);
        console.log(`   Fonts: ${w.fonts.display} / ${w.fonts.body} (import webfonts explicitly; never rely on silent fallback)`);
        console.log(`   Signature: ${w.signature}\n`);
      });
    }
    process.exit(0);
  }

  if (opts.sub === "log") {
    if (!opts.world) {
      console.error("Missing --world <slug>");
      process.exit(1);
    }
    const logPath = opts.log || ".idnd/log.json";
    try {
      const entry = appendLog(logPath, {
        world: opts.world,
        shape: opts.shape,
        mode: opts.mode || "unspecified",
        summary: opts.summary,
        score: opts.score
      });
      console.log(JSON.stringify(entry, null, 2));
      process.exit(0);
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  }

  console.error("Usage: node world.mjs <list|show <slug>|deal|log> [options]");
  process.exit(1);
}
