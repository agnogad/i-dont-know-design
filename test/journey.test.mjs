import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { auditAccessibility, loadTask, parseTimeout, parseViewport } from "../skills/idnd/scripts/journey.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test("parseViewport accepts valid dimensions and rejects invalid or oversized ones", () => {
  assert.deepEqual(parseViewport("1280x800"), { width: 1280, height: 800 });
  assert.throws(() => parseViewport("0x640"), /Invalid viewport/);
  assert.throws(() => parseViewport("5000x800"), /Maximum viewport/);
});

test("parseTimeout accepts valid ms values and rejects out-of-range values", () => {
  assert.equal(parseTimeout("5000"), 5000);
  assert.throws(() => parseTimeout("50"), /--timeout/);
  assert.throws(() => parseTimeout("200000"), /--timeout/);
});

test("loadTask loads built-in address tasks and example verify-task modules", async () => {
  assert.equal(typeof await loadTask("address-before"), "function");
  assert.equal(typeof await loadTask("address-after"), "function");
  const docsSearch = await loadTask(path.resolve(__dirname, "../examples/verify-tasks/docs-search.mjs"));
  const monitor = await loadTask(path.resolve(__dirname, "../examples/verify-tasks/monitor.mjs"));
  assert.equal(typeof docsSearch, "function");
  assert.equal(typeof monitor, "function");
});

test("auditAccessibility passes when evaluate returns no issues and throws with details when issues exist", async () => {
  await auditAccessibility({ evaluate: async () => [] });
  await assert.rejects(
    () => auditAccessibility({ evaluate: async () => ["Missing <main> landmark.", "Image missing alt attribute: /hero.png"] }),
    /Missing <main> landmark/
  );
});
