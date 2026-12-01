import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadShapes, dealShapes } from "../skills/idnd/scripts/shape.mjs";
import { appendLog, readLog } from "../skills/idnd/scripts/world.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHAPE_CLI = path.resolve(__dirname, "../skills/idnd/scripts/shape.mjs");

test("shapes.json contains 16 distinct shapes with complete composition fields", () => {
  const shapes = loadShapes();
  assert.equal(shapes.length, 16);
  const slugs = new Set();
  for (const shape of shapes) {
    assert.ok(!slugs.has(shape.slug), `Duplicate slug: ${shape.slug}`);
    slugs.add(shape.slug);
    assert.ok(shape.posture && shape.heroLayout && shape.nav && shape.firstSection);
    assert.ok(shape.signature && shape.avoid && shape.forbid);
    assert.ok(Array.isArray(shape.modes) && shape.modes.length > 0);
    assert.ok(Array.isArray(shape.sections) && shape.sections.length >= 4);
  }
  assert.equal(new Set(shapes.map((s) => s.posture)).size >= 8, true);
});

test("dealShapes respects mode and excludes shapes logged in the last 3 builds", () => {
  const docsDeal = dealShapes({ mode: "docs" });
  assert.equal(docsDeal.dealt.length, 3);
  for (const shape of docsDeal.dealt) {
    assert.ok(shape.modes.includes("docs"), `Expected "${shape.slug}" to support docs mode`);
  }
  assert.equal(new Set(docsDeal.dealt.map((s) => s.posture)).size, 3);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-shapes-"));
  const logPath = path.join(tmpDir, ".idnd", "log.json");
  const firstDeal = dealShapes({ mode: "marketing", prompt: "map shop", logPath });
  for (const shape of firstDeal.dealt) {
    appendLog(logPath, { world: "swiss-grid", shape: shape.slug, mode: "marketing" });
  }
  const secondDeal = dealShapes({ mode: "marketing", prompt: "map shop", logPath });
  const firstSlugs = new Set(firstDeal.dealt.map((s) => s.slug));
  for (const shape of secondDeal.dealt) {
    assert.equal(firstSlugs.has(shape.slug), false, `${shape.slug} should be excluded by rotation`);
  }
  assert.ok(readLog(logPath).every((entry) => entry.shape));
});

test("shape.mjs CLI supports help, list, show and deal (human + JSON)", () => {
  for (const args of [["--help"], ["list", "--mode", "app"], ["show", "workbench", "--json"], ["deal", "--mode", "marketing", "--json"]]) {
    const run = spawnSync(process.execPath, [SHAPE_CLI, ...args], { encoding: "utf8" });
    assert.equal(run.status, 0, `shape.mjs ${args.join(" ")} failed: ${run.stderr}`);
  }
  const showRun = spawnSync(process.execPath, [SHAPE_CLI, "show", "workbench", "--json"], { encoding: "utf8" });
  assert.equal(JSON.parse(showRun.stdout).slug, "workbench");
  const dealRun = spawnSync(process.execPath, [SHAPE_CLI, "deal", "--mode", "app", "--json"], { encoding: "utf8" });
  assert.equal(JSON.parse(dealRun.stdout).dealt.length, 3);
});

test("shape.mjs rejects an unknown slug", () => {
  const run = spawnSync(process.execPath, [SHAPE_CLI, "show", "no-such-shape"], { encoding: "utf8" });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /Unknown shape/);
});
