import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RULES } from "../skills/idnd/scripts/rules.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

test("site/index.html ALL_RULES matches rules.mjs rule IDs 1:1", () => {
  const html = fs.readFileSync(path.join(ROOT, "site/index.html"), "utf8");
  const block = html.match(/const ALL_RULES = \[([\s\S]*?)\];/);
  assert.ok(block, "Could not find ALL_RULES array in site/index.html");
  const siteIds = new Set([...block[1].matchAll(/id:\s*"([^"]+)"/g)].map(m => m[1]));
  const ruleIds = new Set(RULES.map(r => r.id));
  assert.deepEqual([...siteIds].sort(), [...ruleIds].sort());
});
