import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { RULES } from "../skills/idnd/scripts/rules.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SKILL_DIR = path.join(ROOT, "skills", "idnd");
const SKILL_MD = path.join(SKILL_DIR, "SKILL.md");

test("SKILL.md has Codex-safe frontmatter, matching directory name, and stays concise (<180 lines)", () => {
  const content = fs.readFileSync(SKILL_MD, "utf8");
  const lines = content.split(/\r?\n/);
  assert.ok(lines.length < 180, `SKILL.md too long (${lines.length} lines)`);
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(fmMatch, "Missing YAML frontmatter");
  const topKeys = fmMatch[1]
    .split(/\r?\n/)
    .filter((l) => /^[a-zA-Z0-9_-]+:/.test(l))
    .map((l) => l.split(":")[0]);
  const allowedKeys = new Set(["name", "description", "license", "metadata", "allowed-tools"]);
  for (const key of topKeys) {
    assert.ok(allowedKeys.has(key), `Non-portable top-level frontmatter key: ${key}`);
  }
  assert.match(content, /^name:\s*idnd\s*$/m);
  assert.match(content, /Do not use for/i, "SKILL.md description should include negative triggers");
});

test("no Claude-only shell variable leaks across SKILL.md and references", () => {
  const files = [
    SKILL_MD,
    ...fs.readdirSync(path.join(SKILL_DIR, "references"))
      .filter((f) => f.endsWith(".md"))
      .map((f) => path.join(SKILL_DIR, "references", f))
  ];
  const forbidden = /\$\{CLAUDE_(?:SKILL_DIR|PLUGIN_ROOT|PROJECT_DIR|SESSION_ID)\}|\$ARGUMENTS/;
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(forbidden.test(content), false, `Found host-locked variable in ${file}`);
  }
});

test("all relative Markdown links in SKILL.md and references resolve to existing files", () => {
  const files = [
    SKILL_MD,
    ...fs.readdirSync(path.join(SKILL_DIR, "references"))
      .filter((f) => f.endsWith(".md"))
      .map((f) => path.join(SKILL_DIR, "references", f))
  ];
  const linkRe = /\[[^\]]+\]\(([^)#]+)(?:#[^)]+)?\)/g;
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    let match;
    while ((match = linkRe.exec(content)) !== null) {
      const target = match[1];
      if (/^https?:\/\//.test(target)) continue;
      const resolved = path.resolve(path.dirname(file), target);
      assert.ok(fs.existsSync(resolved), `Broken link "${target}" in ${path.relative(ROOT, file)}`);
    }
  }
});

test("rule IDs documented in floor-and-gates.md match rules.mjs 1:1", () => {
  const doc = fs.readFileSync(path.join(SKILL_DIR, "references", "floor-and-gates.md"), "utf8");
  const docIds = new Set([...doc.matchAll(/`\[([a-z0-9-]+)\]`/g)].map((m) => m[1]).filter((id) => id !== "rule-id"));
  const codeIds = new Set(RULES.map((r) => r.id));
  for (const id of codeIds) {
    assert.ok(docIds.has(id), `Rule "${id}" in rules.mjs is missing from floor-and-gates.md`);
  }
  for (const id of docIds) {
    assert.ok(codeIds.has(id), `Documented rule "[${id}]" in floor-and-gates.md does not exist in rules.mjs`);
  }
});

test("plugin manifests and Codex openai.yaml are valid", () => {
  const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, ".claude-plugin", "plugin.json"), "utf8"));
  assert.ok(Array.isArray(plugin.skills) && plugin.skills.length > 0);
  for (const rel of plugin.skills) {
    assert.equal(rel.startsWith(".."), false, "plugin.json skill path must stay within plugin root");
    assert.ok(fs.existsSync(path.resolve(ROOT, rel, "SKILL.md")));
  }

  const marketplace = JSON.parse(fs.readFileSync(path.join(ROOT, ".claude-plugin", "marketplace.json"), "utf8"));
  assert.equal(marketplace.plugins[0].source, "./");

  const openaiYaml = fs.readFileSync(path.join(SKILL_DIR, "agents", "openai.yaml"), "utf8");
  assert.match(openaiYaml, /display_name:/);
  assert.match(openaiYaml, /short_description:/);
  assert.match(openaiYaml, /default_prompt:/);
});

test("installer handles --help, --dry-run, real --dir copy, self-copy guard, and invalid flags", () => {
  const installer = path.join(ROOT, "bin", "install.js");

  const helpRun = spawnSync(process.execPath, [installer, "--help"], { encoding: "utf8" });
  assert.equal(helpRun.status, 0);
  assert.match(helpRun.stdout, /i-dont-know-design/);

  const dryRun = spawnSync(process.execPath, [installer, "--agent", "antigravity,claude,codex", "--dry-run"], {
    encoding: "utf8"
  });
  assert.equal(dryRun.status, 0);
  assert.match(dryRun.stdout, /dry-run/);

  const tmpDest = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-install-"));
  const copyRun = spawnSync(process.execPath, [installer, "--dir", tmpDest], { encoding: "utf8" });
  assert.equal(copyRun.status, 0);
  assert.ok(fs.existsSync(path.join(tmpDest, "idnd", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(tmpDest, "idnd", "scripts", "check.mjs")));

  const badAgent = spawnSync(process.execPath, [installer, "--agent", "not-an-agent", "--dry-run"], {
    encoding: "utf8"
  });
  assert.equal(badAgent.status, 1);

  const selfCopy = spawnSync(process.execPath, [installer, "--dir", SKILL_DIR], { encoding: "utf8" });
  assert.equal(selfCopy.status, 1);
});
