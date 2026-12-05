import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { scanPaths } from "../skills/idnd/scripts/check.mjs";

test("Expo address forms match the scores shown in the gallery", () => {
  const rootDir = fileURLToPath(new URL("../native/address-editor/", import.meta.url));
  const before = scanPaths(["Before.jsx"], { rootDir });
  assert.deepEqual(before.findings.map(hit => hit.rule).sort(), ["fixed-text-size", "keyboard-cover"]);
  const after = scanPaths(["After.jsx"], { rootDir });
  assert.equal(after.scannedFiles, 1);
  assert.equal(after.summary.total, 0);
});
