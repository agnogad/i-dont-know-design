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

test("SwiftUI profile example catches mobile issues in Before and passes After cleanly", () => {
  const rootDir = fileURLToPath(new URL("../native/swiftui-profile/", import.meta.url));
  const before = scanPaths(["Before.swift"], { rootDir });
  assert.equal(before.platform, "mobile");
  assert.deepEqual(
    [...new Set(before.findings.map(hit => hit.rule))].sort(),
    ["back-gesture", "fixed-text-size", "safe-area-off"]
  );
  const after = scanPaths(["After.swift"], { rootDir });
  assert.equal(after.platform, "mobile");
  assert.equal(after.scannedFiles, 1);
  assert.equal(after.summary.total, 0);
});

test("Flutter checkout example catches mobile issues in Before and passes After cleanly", () => {
  const rootDir = fileURLToPath(new URL("../native/flutter-checkout/", import.meta.url));
  const before = scanPaths(["Before.dart"], { rootDir });
  assert.equal(before.platform, "mobile");
  assert.deepEqual(
    [...new Set(before.findings.map(hit => hit.rule))].sort(),
    ["back-gesture", "fixed-text-size"]
  );
  const after = scanPaths(["After.dart"], { rootDir });
  assert.equal(after.platform, "mobile");
  assert.equal(after.scannedFiles, 1);
  assert.equal(after.summary.total, 0);
});
