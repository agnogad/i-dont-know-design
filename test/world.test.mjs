import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadWorlds, dealWorlds, appendLog, readLog } from "../skills/idnd/scripts/world.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORLD_CLI = path.resolve(__dirname, "../skills/idnd/scripts/world.mjs");

test("worlds.json contains 10 valid, distinct starter worlds", () => {
  const worlds = loadWorlds();
  assert.equal(worlds.length, 10);
  const slugs = new Set();
  for (const w of worlds) {
    assert.ok(!slugs.has(w.slug), `Duplicate slug: ${w.slug}`);
    slugs.add(w.slug);
    assert.ok(w.palette.paper && w.palette.ink && w.palette.accent && w.palette.accentInk);
    assert.ok(w.fonts.display && w.fonts.body);
    assert.ok(Array.isArray(w.modes) && w.modes.length > 0);
  }
});

test("dealWorlds respects mode compatibility (e.g., docs) and excludes last 3 logged worlds", () => {
  const docsDeal = dealWorlds({ mode: "docs" });
  assert.equal(docsDeal.dealt.length, 3);
  for (const w of docsDeal.dealt) {
    assert.ok(w.modes.includes("docs"), `Expected "${w.slug}" to support docs mode`);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-worlds-"));
  const logPath = path.join(tmpDir, ".idnd", "log.json");

  const firstDeal = dealWorlds({ mode: "marketing", prompt: "bakery shop in Lisbon", logPath });
  assert.equal(firstDeal.dealt.length, 3);
  assert.equal(new Set(firstDeal.dealt.map((w) => w.slug)).size, 3);
  assert.equal(firstDeal.dealt[0].slug, "sunlit-market");

  for (const w of firstDeal.dealt) {
    appendLog(logPath, { world: w.slug, mode: "marketing", summary: "test build" });
  }
  assert.equal(readLog(logPath).length, 3);

  const secondDeal = dealWorlds({ mode: "marketing", prompt: "bakery shop in Lisbon", logPath });
  assert.equal(secondDeal.dealt.length, 3);
  const firstSlugs = new Set(firstDeal.dealt.map((w) => w.slug));
  for (const w of secondDeal.dealt) {
    assert.equal(firstSlugs.has(w.slug), false, `World "${w.slug}" should have been excluded by rotation log`);
  }
});

test("appendLog rejects unknown slugs and refuses to overwrite corrupt log files", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-log-err-"));
  const logPath = path.join(tmpDir, ".idnd", "log.json");

  assert.throws(() => appendLog(logPath, { world: "does-not-exist", mode: "app" }), /Unknown world/);

  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  fs.writeFileSync(logPath, "{broken json", "utf8");
  assert.throws(() => appendLog(logPath, { world: "blueprint", mode: "app" }), /corrupt log/i);
  assert.equal(fs.readFileSync(logPath, "utf8"), "{broken json");
});

test("world.mjs CLI supports --help, list, show, deal, and log", () => {
  const helpRun = spawnSync(process.execPath, [WORLD_CLI, "--help"], { encoding: "utf8" });
  assert.equal(helpRun.status, 0);

  const listRun = spawnSync(process.execPath, [WORLD_CLI, "list"], { encoding: "utf8" });
  assert.equal(listRun.status, 0);
  assert.match(listRun.stdout, /graphite-studio/);

  const showRun = spawnSync(process.execPath, [WORLD_CLI, "show", "blueprint"], { encoding: "utf8" });
  assert.equal(showRun.status, 0);
  assert.equal(JSON.parse(showRun.stdout).slug, "blueprint");

  const dealRun = spawnSync(process.execPath, [WORLD_CLI, "deal", "--mode", "app", "--json"], { encoding: "utf8" });
  assert.equal(dealRun.status, 0);
  assert.equal(JSON.parse(dealRun.stdout).dealt.length, 3);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-world-cli-"));
  const logPath = path.join(tmpDir, "log.json");
  const logRun = spawnSync(
    process.execPath,
    [WORLD_CLI, "log", "--world", "ledger", "--shape", "ledger-board", "--mode", "app", "--summary", "Invoices", "--score", "22", "--log", logPath],
    { encoding: "utf8" }
  );
  assert.equal(logRun.status, 0);
  const logged = JSON.parse(logRun.stdout);
  assert.equal(logged.score, 22);
  assert.equal(logged.shape, "ledger-board");
  assert.equal(readLog(logPath)[0].shape, "ledger-board");
});
