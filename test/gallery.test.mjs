import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { scanPaths } from "../skills/idnd/scripts/check.mjs";

const gallery = new URL("../examples/", import.meta.url);
const pairs = JSON.parse(fs.readFileSync(new URL("manifest.json", gallery), "utf8"));

for (const pair of pairs) {
  test(`gallery scores match the published ${pair.slug} comparison`, () => {
    for (const edition of ["before", "after"]) {
      const record = pair[edition];
      const result = scanPaths([record.html], { rootDir: fileURLToPath(gallery) });
      assert.equal(result.scannedFiles, 1, record.html);
      assert.deepEqual(result.summary, record.summary, record.html);
      assert.deepEqual([...new Set(result.findings.map(hit => hit.rule))].sort(),
        [...record.rules].sort(), record.html);
      assert.ok(fs.existsSync(new URL(record.png, gallery)), record.png);
    }
    assert.ok(fs.existsSync(new URL(pair.comparisonPng, gallery)), pair.comparisonPng);
  });
}

test("the manifest covers every before/after HTML pair exactly once", () => {
  const slugs = fs.readdirSync(gallery, { withFileTypes: true })
    .filter(entry => entry.isDirectory() &&
      ["before", "after"].some(edition => fs.existsSync(new URL(`${entry.name}/${edition}/index.html`, gallery))))
    .map(entry => entry.name);
  assert.ok(slugs.length > 0);
  assert.deepEqual(pairs.map(pair => pair.slug).sort(), slugs.sort());
});
