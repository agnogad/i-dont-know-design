import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { diagnose } from "../skills/idnd/scripts/doctor.mjs";

const DOCTOR_CLI = fileURLToPath(new URL("../skills/idnd/scripts/doctor.mjs", import.meta.url));

test("diagnose reports node, platform, briefs, and catches malformed .idnd/config.json", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-doctor-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, "package.json"), '{"dependencies":{"next":"*"}}');
  fs.mkdirSync(path.join(dir, ".idnd"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".idnd/project.md"), "# Project");
  const clean = diagnose(dir);
  assert.equal(clean.ok, true);
  assert.equal(clean.platform, "web");
  assert.deepEqual(clean.briefs, [".idnd/project.md"]);

  fs.writeFileSync(path.join(dir, ".idnd/config.json"), "{broken json");
  const broken = diagnose(dir);
  assert.equal(broken.ok, false);
  assert.equal(broken.config.valid, false);

  fs.writeFileSync(path.join(dir, ".idnd/config.json"), "[]");
  const arrayCfg = diagnose(dir);
  assert.equal(arrayCfg.ok, false);
  assert.equal(arrayCfg.config.valid, false);

  const missing = diagnose(path.join(dir, "does-not-exist"));
  assert.equal(missing.exists, false);
  assert.equal(missing.ok, false);
});

test("doctor CLI supports --help and --json", () => {
  const help = spawnSync(process.execPath, [DOCTOR_CLI, "--help"], { encoding: "utf8" });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /idnd doctor/);
  const json = spawnSync(process.execPath, [DOCTOR_CLI, ".", "--json"], { encoding: "utf8" });
  assert.equal(json.status, 0);
  assert.equal(JSON.parse(json.stdout).node.ok, true);
});
