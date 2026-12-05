import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-package-"));
const npm = (args, cwd) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
  cwd, encoding: "utf8"
});

try {
  const [archive] = JSON.parse(npm(["pack", "--json", "--pack-destination", temp], root));
  fs.writeFileSync(path.join(temp, "package.json"), '{"name":"idnd-consumer","private":true}');
  npm(["install", "--offline", "--no-audit", "--no-fund", archive.filename], temp);
  const run = (...args) => npm(["exec", "--offline", "--", ...args], temp);
  run("i-dont-know-design", "install", "--dir", "skills");
  assert.ok(fs.existsSync(path.join(temp, "skills/idnd/SKILL.md")));
  fs.writeFileSync(path.join(temp, "page.html"), "<main>Hello</main>");
  const report = JSON.parse(run("idnd", "check", "page.html", "--json"));
  assert.equal(report.scannedFiles, 1);
  assert.equal(report.summary.total, 0);
  const sarif = JSON.parse(run("idnd", "check", "page.html", "--sarif"));
  assert.equal(sarif.version, "2.1.0");
  assert.equal(sarif.runs[0].tool.driver.name, "idnd");
  assert.equal(JSON.parse(run("idnd", "style", "show", "m3")).slug, "materialyou");
  assert.match(run("idnd", "verify", "--help"), /idnd verify <url>/);
  assert.match(run("idnd", "compare", "--help"), /baseline-url/);
  assert.ok(JSON.parse(run("idnd", "inspect", "skills", "--json")).scanned > 0);
  assert.equal(JSON.parse(run("idnd", "doctor", "--json")).node.ok, true);
  const worlds = execFileSync(process.execPath, ["skills/idnd/scripts/world.mjs", "list"], { cwd: temp });
  assert.match(worlds.toString(), /swiss-grid/);
  console.log("Published package layout, both binaries, and installed skill verified.");
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
