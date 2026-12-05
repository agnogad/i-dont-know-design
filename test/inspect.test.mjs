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

test("inspect resolves tsconfig path aliases and named export lists", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-alias-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "src/components"), { recursive: true });
  fs.writeFileSync(path.join(root, "tsconfig.json"), '{\n  // comment\n  "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["src/*"] } }\n}');
  fs.writeFileSync(path.join(root, "src/components/Badge.tsx"), "function Badge() {}\nexport { Badge };\nexport type BadgeTone = 'ok' | 'warn';");
  fs.writeFileSync(path.join(root, "src/App.tsx"), "import { Badge } from '@/components/Badge';");
  const out = inspectProject(root);
  const badge = out.symbols.find(s => s.name === "Badge");
  assert.ok(badge);
  assert.equal(badge.importedBy.length, 1);
  assert.equal(badge.importedBy[0].file, "src/App.tsx");
  assert.ok(out.symbols.some(s => s.name === "BadgeTone"));
});

test("inspect resolves multi-target aliases, separate default exports, and barrel re-exports", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-barrel-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "lib"), { recursive: true });
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.writeFileSync(path.join(root, "tsconfig.json"), '{"compilerOptions":{"paths":{"@/*":["src/*","lib/*"]}}}');
  fs.writeFileSync(path.join(root, "lib/Card.tsx"), "function Card() {}\nexport { Card };\nexport default Card;");
  fs.writeFileSync(path.join(root, "src/index.ts"), "export { Card } from '@/Card';");
  const out = inspectProject(root);
  const card = out.symbols.find(s => s.name === "Card" && s.file === "lib/Card.tsx");
  assert.ok(card);
  assert.equal(card.importedBy.length, 1);
  assert.equal(card.importedBy[0].file, "src/index.ts");
});

test("inspect tracks wildcard barrel re-exports as consumers", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-wildcard-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "ui"), { recursive: true });
  fs.writeFileSync(path.join(root, "ui/Tag.tsx"), "export function Tag() {}\nexport const tagTone = 'ok';");
  fs.writeFileSync(path.join(root, "ui/index.ts"), "export * from './Tag';");
  const out = inspectProject(root);
  const tag = out.symbols.find(s => s.name === "Tag");
  assert.ok(tag);
  assert.equal(tag.importedBy.length, 1);
  assert.equal(tag.importedBy[0].file, "ui/index.ts");
});

test("inspect handles string-aware JSONC comments, exact vs wildcard aliases, and multiline re-exports", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-jsonc-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.mkdirSync(path.join(root, "packages/app/src"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "tsconfig.json"),
    '{\n  "compilerOptions": {\n    "baseUrl": ".", // trailing comment\n    "paths": { "@": ["src"], "@/*": ["packages/app/src/*"] }\n    /* later comment */\n  },\n}'
  );
  fs.writeFileSync(path.join(root, "packages/app/src/Btn.tsx"), "export function Btn() {}");
  fs.writeFileSync(path.join(root, "src/index.ts"), "export {\n  Btn\n} from '@/Btn';");
  const out = inspectProject(root);
  const btn = out.symbols.find(s => s.name === "Btn" && s.file === "packages/app/src/Btn.tsx");
  assert.ok(btn);
  assert.equal(btn.importedBy.length, 1);
  assert.equal(btn.importedBy[0].file, "src/index.ts");
});
