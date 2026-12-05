import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

test("all relative file and directory links in README.md resolve to existing paths", () => {
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  const mdLinks = [...readme.matchAll(/\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)/g)].map(m => m[1]);
  const imgSrcs = [...readme.matchAll(/<img\s+[^>]*src="([^"]+)"/g)].map(m => m[1]);
  const targets = [...mdLinks, ...imgSrcs].filter(ref => !/^https?:\/\//.test(ref));
  assert.ok(targets.length > 0);
  for (const rel of targets) {
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `Broken relative link in README.md: ${rel}`);
  }
});
