#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, "../skills/idnd");
const HOME = os.homedir();

const AGENT_TARGETS = {
  antigravity: {
    label: "Google Antigravity",
    detectDir: path.join(HOME, ".gemini"),
    globalDest: path.join(HOME, ".gemini", "config", "skills", "idnd"),
    projectDest: (cwd) => path.join(cwd, ".agents", "skills", "idnd"),
    invoke: "/idnd"
  },
  claude: {
    label: "Claude Code",
    detectDir: path.join(HOME, ".claude"),
    globalDest: path.join(HOME, ".claude", "skills", "idnd"),
    projectDest: (cwd) => path.join(cwd, ".claude", "skills", "idnd"),
    invoke: "/idnd"
  },
  codex: {
    label: "Codex CLI",
    detectDir: path.join(HOME, ".codex"),
    globalDest: path.join(HOME, ".agents", "skills", "idnd"),
    projectDest: (cwd) => path.join(cwd, ".agents", "skills", "idnd"),
    invoke: "$idnd"
  },
  cursor: {
    label: "Cursor",
    detectDir: path.join(HOME, ".cursor"),
    globalDest: path.join(HOME, ".agents", "skills", "idnd"),
    projectDest: (cwd) => path.join(cwd, ".cursor", "skills", "idnd"),
    invoke: "/idnd"
  },
  opencode: {
    label: "OpenCode",
    detectDir: path.join(HOME, ".config", "opencode"),
    globalDest: path.join(HOME, ".agents", "skills", "idnd"),
    projectDest: (cwd) => path.join(cwd, ".agents", "skills", "idnd"),
    invoke: "/idnd"
  },
  gemini: {
    label: "Gemini CLI",
    detectDir: path.join(HOME, ".gemini"),
    globalDest: path.join(HOME, ".gemini", "skills", "idnd"),
    projectDest: (cwd) => path.join(cwd, ".gemini", "skills", "idnd"),
    invoke: "/idnd"
  },
  copilot: {
    label: "GitHub Copilot",
    detectDir: null,
    globalDest: null,
    projectDest: (cwd) => path.join(cwd, ".github", "skills", "idnd"),
    invoke: "idnd"
  }
};

function isInsideOrEqual(candidate, parent) {
  const rel = path.relative(path.resolve(parent), path.resolve(candidate));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

function copyDir(src, dest) {
  if (isInsideOrEqual(dest, src)) {
    throw new Error(`Refusing to copy "${src}" into itself ("${dest}").`);
  }
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function runSubscript(scriptName, args) {
  const scriptPath = path.join(SKILL_SRC, "scripts", scriptName);
  const res = spawnSync(process.execPath, [scriptPath, ...args], { stdio: "inherit" });
  process.exit(res.status ?? 1);
}

function parseInstallArgs(argv) {
  const opts = { agents: null, project: false, dir: null, dryRun: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--project") opts.project = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else if (a === "--agent") {
      const val = argv[++i];
      if (!val || val.startsWith("-")) {
        throw new Error("Missing value for --agent. Example: --agent antigravity,claude");
      }
      opts.agents = val.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (opts.agents.length === 0) {
        throw new Error("--agent requires at least one valid agent name.");
      }
    } else if (a === "--dir") {
      const val = argv[++i];
      if (!val || val.startsWith("-")) {
        throw new Error("Missing value for --dir. Example: --dir ./custom/skills");
      }
      opts.dir = val;
    } else {
      throw new Error(`Unknown option: ${a}. Run with --help for usage.`);
    }
  }
  return opts;
}

function printHelp() {
  console.log(`i-dont-know-design (idnd)

Usage:
  npx i-dont-know-design [install] [options]
  npx i-dont-know-design check [paths...] [--json|--sarif] [--platform web|mobile|universal] [--fail-on floor|reflex] [--list-rules] [--init]
  npx i-dont-know-design inspect [project-directory] [--json]
  npx i-dont-know-design doctor [project-directory] [--json]
  npx i-dont-know-design compare <baseline-url> <candidate-url> --task <name|./task.mjs> [--repeat 1..10] [--viewport WIDTHxHEIGHT ...] [--timeout <ms>] [--a11y] [--out <dir>] [--json]
  npx i-dont-know-design verify <url> --task <address-before|address-after|./task.mjs> [--viewport WIDTHxHEIGHT] [--timeout <ms>] [--a11y] [--out <dir>] [--json]
  npx i-dont-know-design world <list|show|deal|log> [options]
  npx i-dont-know-design shape <list|show|deal> [--mode <mode>] [--prompt <text>] [--log <path>] [--json]
  npx i-dont-know-design style <list|show <slug>> [--platform <web|android|ios|...>] [--json]

Install options:
  --agent <list>   Comma-separated agents: ${Object.keys(AGENT_TARGETS).join(",")}
  --project        Install into the current project directory instead of global user folders
  --dir <path>     Install into a custom skills folder (copies into <path>/idnd)
  --dry-run        Print target folders without writing files`);
}

function main() {
  const argv = process.argv.slice(2);
  if (argv[0] === "check") return runSubscript("check.mjs", argv.slice(1));
  if (argv[0] === "inspect") return runSubscript("inspect.mjs", argv.slice(1));
  if (argv[0] === "doctor") return runSubscript("doctor.mjs", argv.slice(1));
  if (argv[0] === "compare") return runSubscript("compare.mjs", argv.slice(1));
  if (argv[0] === "verify") return runSubscript("verify.mjs", argv.slice(1));
  if (argv[0] === "world") return runSubscript("world.mjs", argv.slice(1));
  if (argv[0] === "shape") return runSubscript("shape.mjs", argv.slice(1));
  if (argv[0] === "style") return runSubscript("style.mjs", argv.slice(1));

  const installArgv = argv[0] === "install" ? argv.slice(1) : argv;
  let opts;
  try {
    opts = parseInstallArgs(installArgv);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  const cwd = process.cwd();
  const destinations = new Map();

  if (opts.dir) {
    const dest = path.resolve(opts.dir, "idnd");
    destinations.set(dest, ["Custom directory"]);
  } else {
    let selectedKeys;
    if (opts.agents) {
      const invalid = opts.agents.filter((k) => !AGENT_TARGETS[k]);
      if (invalid.length > 0) {
        console.error(
          `Error: Unknown agent(s): ${invalid.join(", ")}. Valid agents: ${Object.keys(AGENT_TARGETS).join(", ")}`
        );
        process.exit(1);
      }
      selectedKeys = opts.agents;
    } else {
      selectedKeys = Object.keys(AGENT_TARGETS).filter((k) => {
        const t = AGENT_TARGETS[k];
        return opts.project ? k === "codex" : Boolean(t.detectDir && fs.existsSync(t.detectDir));
      });
    }

    const keys = selectedKeys.length > 0 ? selectedKeys : ["codex"];
    for (const key of keys) {
      const target = AGENT_TARGETS[key];
      const dest = opts.project ? target.projectDest(cwd) : target.globalDest || target.projectDest(cwd);
      const list = destinations.get(dest) || [];
      list.push(target.label);
      destinations.set(dest, list);
    }
  }

  console.log(`Installing idnd (I Don't Know Design)${opts.dryRun ? " [dry-run]" : ""}:\n`);
  try {
    for (const [dest, labels] of destinations.entries()) {
      if (!opts.dryRun) {
        copyDir(SKILL_SRC, dest);
      }
      console.log(`  ✓ ${dest}  (${labels.join(", ")})`);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
  console.log("\nTry asking your agent: /idnd build a landing page  or  /idnd fix this screen");
}

main();
