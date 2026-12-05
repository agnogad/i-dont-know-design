import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { inspectProject } from "../skills/idnd/scripts/inspect.mjs";

test("inspect resolves aliased and default imports against the right component and line", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-source-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "ui"));
  fs.mkdirSync(path.join(root, "other"));
  fs.mkdirSync(path.join(root, "node_modules"));
  fs.writeFileSync(path.join(root, "ui/index.tsx"), "export default function Button() {}\nexport const money = () => 0;");
  fs.writeFileSync(path.join(root, "other/index.tsx"), "export default function Button() {}");
  fs.writeFileSync(path.join(root, "node_modules/Fake.tsx"), "export const Fake = 1;");
  fs.writeFileSync(path.join(root, "page.tsx"), "\nimport Action, {\n  money as amount\n} from './ui';");
  fs.writeFileSync(path.join(root, "theme.css"), ":root { --focus: #036; }\n@media (max-width: 36rem) {\n.button { padding: 1rem; }\n}");
  const out = inspectProject(root);
  assert.equal(out.scanned, 4);
  assert.deepEqual(out.symbols.map(s => [s.name, s.importedBy.length]), [["Button", 1], ["money", 1], ["Button", 0]]);
  assert.deepEqual(out.symbols[1].importedBy[0], { file: "page.tsx", local: "amount", line: 2 });
  assert.deepEqual(out.tokens[0], { name: "--focus", value: "#036", file: "theme.css", line: 1 });
  assert.equal(out.responsive[0].line, 2);
  assert.equal(out.styles[0].selector, ".button");
});
