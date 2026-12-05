#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RULES } from "./rules.mjs";

const SKIP_DIRS = new Set([
  "node_modules", ".git", "dist", "build", ".next", ".nuxt",
  ".svelte-kit", ".idnd", "coverage", "Pods", ".gradle", "target", "vendor"
]);

const EXT_TO_STACK = {
  ".html": "web",
  ".htm": "web",
  ".jsx": "web",
  ".tsx": "web",
  ".js": "web",
  ".mjs": "web",
  ".ts": "web",
  ".vue": "web",
  ".svelte": "web",
  ".astro": "web",
  ".css": "css",
  ".scss": "css",
  ".sass": "css",
  ".swift": "swift",
  ".kt": "kotlin",
  ".kts": "kotlin",
  ".dart": "dart",
  ".xml": "xml"
};

function localPlatform(current) {
  if (
    fs.existsSync(path.join(current, "Package.swift")) ||
    fs.existsSync(path.join(current, "pubspec.yaml")) ||
    fs.existsSync(path.join(current, "build.gradle")) ||
    fs.existsSync(path.join(current, "build.gradle.kts"))
  ) {
    return "mobile";
  }
  const pkgPath = path.join(current, "package.json");
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      const hasMobile = Boolean(
        deps["react-native"] || deps["expo"] || deps["@capacitor/core"] || deps["@ionic/react"]
      );
      const hasWeb = Boolean(
        deps["react-dom"] || deps["next"] || deps["vite"] || deps["vue"] ||
        deps["svelte"] || deps["astro"] || deps["react-native-web"]
      );
      if (hasMobile && hasWeb) return "universal";
      if (hasMobile) return "mobile";
      return "web";
    } catch {
      return "web";
    }
  }
  return null;
}

function platformForDirectory(directory, cache) {
  if (cache.has(directory)) return cache.get(directory);
  const parent = path.dirname(directory);
  const platform = localPlatform(directory) ??
    (parent === directory ? "web" : platformForDirectory(parent, cache));
  cache.set(directory, platform);
  return platform;
}

export function detectPlatform(startPath) {
  const target = path.resolve(startPath);
  const directory = fs.existsSync(target) && fs.statSync(target).isFile()
    ? path.dirname(target) : target;
  return platformForDirectory(directory, new Map());
}

export function loadConfig(rootDir) {
  const cfgPath = path.join(rootDir, ".idnd", "config.json");
  if (!fs.existsSync(cfgPath)) return { ignoreRules: [], ignorePaths: [] };
  try {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      console.error(`Warning: Ignoring invalid .idnd/config.json at ${cfgPath} (expected JSON object).`);
      return { ignoreRules: [], ignorePaths: [] };
    }
    return {
      ignoreRules: Array.isArray(parsed.ignoreRules) ? parsed.ignoreRules : [],
      ignorePaths: Array.isArray(parsed.ignorePaths) ? parsed.ignorePaths : []
    };
  } catch (err) {
    console.error(`Warning: Failed to parse .idnd/config.json at ${cfgPath}: ${err.message}`);
    return { ignoreRules: [], ignorePaths: [] };
  }
}

function normalizeIgnorePath(p) {
  return String(p || "")
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/\/+$/, "");
}

function matchesIgnorePath(relPath, normalizedIgnores) {
  for (const prefix of normalizedIgnores) {
    if (!prefix) continue;
    if (relPath === prefix || relPath.startsWith(`${prefix}/`)) return true;
  }
  return false;
}

const KNOWN_RULE_IDS = new Set(RULES.map((r) => r.id));

function isLineIgnored(lines, lineNum, ruleId) {
  const targetLines = [lines[lineNum - 1] || "", lines[lineNum - 2] || ""];
  return targetLines.some((text) => {
    const match = text.match(/idnd-ignore\s*:?\s+([^\r\n*]+?)(?:\s*(?:\*\/|-->|$))/i);
    if (!match || !match[1]) return false;
    const raw = match[1].split(/--/)[0].trim();
    const tokens = raw.split(/[,\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (tokens.length === 1 && (tokens[0] === "all" || tokens[0] === "*")) return true;
    const validIds = tokens.filter((t) => KNOWN_RULE_IDS.has(t));
    return validIds.includes(ruleId);
  });
}

function collectFiles(targets, ignorePaths, rootDir) {
  const files = new Set();
  const missingTargets = [];
  const seenDirs = new Set();
  const normalizedIgnores = ignorePaths.map(normalizeIgnorePath).filter(Boolean);

  const walk = (abs, depth) => {
    const rel = path.relative(rootDir, abs).replace(/\\/g, "/");
    if (matchesIgnorePath(rel, normalizedIgnores)) return;

    let stat;
    try {
      stat = fs.lstatSync(abs);
      if (stat.isSymbolicLink()) stat = fs.statSync(abs);
    } catch {
      return;
    }
    if (stat.isDirectory()) {
      const name = path.basename(abs);
      if (depth > 0 && SKIP_DIRS.has(name)) return;
      const realDir = fs.realpathSync(abs);
      if (seenDirs.has(realDir)) return;
      seenDirs.add(realDir);
      for (const entry of fs.readdirSync(abs)) {
        walk(path.join(abs, entry), depth + 1);
      }
    } else if (stat.isFile()) {
      const ext = path.extname(abs).toLowerCase();
      if (EXT_TO_STACK[ext]) files.add(abs);
    }
  };

  for (const t of targets) {
    const abs = path.resolve(rootDir, t);
    if (!fs.existsSync(abs)) {
      missingTargets.push(t);
      continue;
    }
    walk(abs, 0);
  }
  return { files: [...files].sort(), missingTargets };
}

export function scanFile(filePath, { platform = "web", ignoreRules = [] } = {}) {
  const ext = path.extname(filePath).toLowerCase();
  const stack = EXT_TO_STACK[ext];
  if (!stack) return [];

  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  const findings = [];

  for (const rule of RULES) {
    if (ignoreRules.includes(rule.id)) continue;
    const stackOk = rule.stacks.includes("all") || rule.stacks.includes(stack);
    const platformOk = rule.platforms.includes("all") || rule.platforms.includes(platform);
    if (!stackOk || !platformOk) continue;

    const rawHits = rule.detect({ content, lines, ext, filePath });
    const activeHits = rawHits.filter((hit) => !isLineIgnored(lines, hit.line, rule.id));
    if (rule.minHitsPerFile && activeHits.length < rule.minHitsPerFile) continue;

    const reportedHits = rule.minHitsPerFile ? [activeHits[0]] : activeHits;
    for (const hit of reportedHits) {
      findings.push({
        rule: rule.id,
        tier: rule.tier,
        category: rule.category,
        file: filePath,
        line: hit.line,
        message: rule.message,
        fix: rule.fix,
        snippet: (hit.snippet || "").slice(0, 140)
      });
    }
  }
  return findings;
}

export function scanPaths(targets, options = {}) {
  const rootDir = path.resolve(options.rootDir || process.cwd());
  const config = loadConfig(rootDir);
  const platformCache = new Map();
  const platforms = new Set();
  const ignoreRules = [...new Set([...config.ignoreRules, ...(options.ignoreRules || [])])];
  const ignorePaths = [...new Set([...config.ignorePaths, ...(options.ignorePaths || [])])];
  const { files, missingTargets } = collectFiles(targets, ignorePaths, rootDir);

  const findings = [];
  for (const file of files) {
    const platform = options.platform || platformForDirectory(path.dirname(file), platformCache);
    platforms.add(platform);
    const fileHits = scanFile(file, { platform, ignoreRules });
    for (const h of fileHits) {
      findings.push({ ...h, file: path.relative(rootDir, h.file).replace(/\\/g, "/") });
    }
  }

  const floorCount = findings.filter((f) => f.tier === "floor").length;
  const reflexCount = findings.filter((f) => f.tier === "reflex").length;

  const platform = platforms.size > 1 ? "mixed" : platforms.values().next().value;
  return {
    platform: platform || options.platform || detectPlatform(path.resolve(rootDir, targets[0] || ".")),
    scannedFiles: files.length,
    missingTargets,
    summary: {
      total: findings.length,
      floor: floorCount,
      reflex: reflexCount
    },
    findings
  };
}

const VALID_PLATFORMS = new Set(["web", "mobile", "universal"]);
const VALID_FAIL_ON = new Set(["floor", "reflex"]);

function parseArgs(argv) {
  const opts = { targets: [], json: false, sarif: false, init: false, listRules: false, platform: null, failOn: "reflex", help: false, error: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") opts.json = true;
    else if (arg === "--sarif") opts.sarif = true;
    else if (arg === "--init") opts.init = true;
    else if (arg === "--list-rules") opts.listRules = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
    else if (arg === "--platform") {
      if (!argv[i + 1] || argv[i + 1].startsWith("-")) { opts.error = "--platform requires a value (web, mobile, or universal)."; break; }
      opts.platform = argv[++i];
    } else if (arg === "--fail-on") {
      if (!argv[i + 1] || argv[i + 1].startsWith("-")) { opts.error = "--fail-on requires a value (floor or reflex)."; break; }
      opts.failOn = argv[++i];
    } else if (arg.startsWith("-")) {
      opts.error = `Unknown option: ${arg}`;
      break;
    } else {
      opts.targets.push(arg);
    }
  }
  if (!opts.error && opts.platform !== null && !VALID_PLATFORMS.has(opts.platform)) {
    opts.error = `Invalid --platform "${opts.platform}". Use web, mobile, or universal.`;
  } else if (!opts.error && !VALID_FAIL_ON.has(opts.failOn)) {
    opts.error = `Invalid --fail-on "${opts.failOn}". Use floor or reflex.`;
  }
  return opts;
}

export function toSarif(result) {
  const usedIds = new Set(result.findings.map((f) => f.rule));
  const rules = RULES.filter((r) => usedIds.has(r.id)).map((r) => ({
    id: r.id,
    shortDescription: { text: r.message },
    help: { text: r.fix },
    defaultConfiguration: { level: r.tier === "floor" ? "error" : "warning" }
  }));
  const results = result.findings.map((f) => ({
    ruleId: f.rule,
    level: f.tier === "floor" ? "error" : "warning",
    message: { text: `${f.message} Fix: ${f.fix}` },
    locations: [{
      physicalLocation: {
        artifactLocation: { uri: f.file },
        region: { startLine: f.line }
      }
    }]
  }));
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [{
      tool: { driver: { name: "idnd", rules } },
      results
    }]
  };
}

function printRules() {
  for (const rule of RULES) {
    console.log(`${rule.id.padEnd(20)} ${rule.tier.padEnd(7)} ${rule.category.padEnd(16)} ${rule.message}`);
    console.log(`${"".padEnd(20)} Fix: ${rule.fix}`);
  }
}

function printHuman(result) {
  console.log(`idnd check — platform: ${result.platform} · files scanned: ${result.scannedFiles}`);
  console.log(`Findings: ${result.summary.total} (${result.summary.floor} Floor · ${result.summary.reflex} Reflex)\n`);
  for (const f of result.findings) {
    const tag = f.tier === "floor" ? "FLOOR " : "REFLEX";
    console.log(`[${tag}] ${f.file}:${f.line} (${f.rule})`);
    console.log(`  ${f.message}`);
    console.log(`  Fix: ${f.fix}`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log("Usage: node check.mjs [paths...] [--json|--sarif] [--platform web|mobile|universal] [--fail-on floor|reflex] [--list-rules] [--init]");
    process.exit(0);
  }
  if (opts.error) {
    console.error(`Error: ${opts.error}`);
    process.exit(1);
  }
  if (opts.init) {
    const configDir = path.resolve(process.cwd(), ".idnd");
    const configPath = path.join(configDir, "config.json");
    if (fs.existsSync(configPath)) {
      console.log(`Already exists: ${configPath}`);
    } else {
      fs.mkdirSync(configDir, { recursive: true });
      fs.writeFileSync(configPath, JSON.stringify({ ignoreRules: [], ignorePaths: [] }, null, 2) + "\n");
      console.log(`Created ${configPath}`);
    }
    process.exit(0);
  }
  if (opts.listRules) {
    printRules();
    process.exit(0);
  }
  const targets = opts.targets.length > 0 ? opts.targets : ["."];
  const result = scanPaths(targets, { platform: opts.platform });
  if (result.missingTargets.length > 0) {
    console.error(`Error: Target path not found: ${result.missingTargets.join(", ")}`);
    process.exit(1);
  }
  if (opts.sarif) {
    console.log(JSON.stringify(toSarif(result), null, 2));
  } else if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printHuman(result);
  }
  const shouldFail =
    opts.failOn === "floor" ? result.summary.floor > 0 : result.summary.total > 0;
  process.exit(shouldFail ? 2 : 0);
}
