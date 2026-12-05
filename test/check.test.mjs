import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { scanPaths, scanFile, detectPlatform } from "../skills/idnd/scripts/check.mjs";
import { RULES } from "../skills/idnd/scripts/rules.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHECK_CLI = path.resolve(__dirname, "../skills/idnd/scripts/check.mjs");
const FIXTURES = path.resolve(__dirname, "fixtures");

test("rule catalog has unique IDs and valid tiers", () => {
  const ids = new Set();
  for (const rule of RULES) {
    assert.ok(!ids.has(rule.id), `Duplicate rule id: ${rule.id}`);
    ids.add(rule.id);
    assert.ok(["floor", "reflex"].includes(rule.tier), `Invalid tier on ${rule.id}`);
    assert.ok(rule.message.length > 10, `Missing message on ${rule.id}`);
    assert.ok(rule.fix.length > 10, `Missing fix on ${rule.id}`);
  }
  assert.equal(RULES.length, 36);
});

test("catches web floor and reflex tells in SlopLanding.html", () => {
  const res = scanPaths([path.join(FIXTURES, "slop/web")], { platform: "web" });
  const ruleIds = new Set(res.findings.map((f) => f.rule));
  const expected = [
    "zoom-disabled",
    "slop-gradient",
    "transition-all",
    "glow-shadow",
    "focus-removed",
    "reduced-motion",
    "tracked-caps-label",
    "sparkle-icon",
    "gradient-text",
    "welcome-back",
    "emoji-icon",
    "buzzword-copy",
    "unverified-claim",
    "invented-stat",
    "clickable-div",
    "hover-scale",
    "decorative-pulse",
    "nested-cards",
    "icon-tile",
    "status-dot",
    "img-no-alt",
    "placeholder-label",
    "vague-button",
    "oops-error"
  ];
  for (const id of expected) {
    assert.ok(ruleIds.has(id), `Expected rule "${id}" to fire on SlopLanding.html`);
  }
  assert.ok(res.summary.floor > 0);
  assert.ok(res.summary.reflex > 0);
});

test("catches mobile tells across SwiftUI, React Native, Flutter, Kotlin, and Android XML", () => {
  const res = scanPaths([path.join(FIXTURES, "slop/mobile")], { platform: "mobile" });
  const ruleIds = new Set(res.findings.map((f) => f.rule));
  for (const id of [
    "fixed-text-size",
    "safe-area-off",
    "back-gesture",
    "keyboard-cover",
    "unvirtualized-list",
    "template-theme",
    "drawer-nav"
  ]) {
    assert.ok(ruleIds.has(id), `Expected mobile rule "${id}" to fire`);
  }

  // Test Kotlin, Android XML, hover-only, and glass-everywhere directly
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-extra-rules-"));
  const ktFile = path.join(tmpDir, "Main.kt");
  fs.writeFileSync(
    ktFile,
    "val c = Purple40\nval s = TextStyle(fontSize = 14.dp)\noverride fun onBackPressed() {}\n",
    "utf8"
  );
  const ktHits = new Set(scanFile(ktFile, { platform: "mobile" }).map((h) => h.rule));
  assert.ok(ktHits.has("template-theme"));
  assert.ok(ktHits.has("fixed-text-size"));
  assert.ok(ktHits.has("back-gesture"));

  const xmlFile = path.join(tmpDir, "layout.xml");
  fs.writeFileSync(xmlFile, '<TextView android:textSize="16dp" />\n', "utf8");
  assert.ok(scanFile(xmlFile, { platform: "mobile" }).some((h) => h.rule === "fixed-text-size"));

  const hoverFile = path.join(tmpDir, "Touch.tsx");
  fs.writeFileSync(hoverFile, "<View onMouseEnter={show} />\n", "utf8");
  assert.ok(scanFile(hoverFile, { platform: "mobile" }).some((h) => h.rule === "hover-only"));
  assert.equal(scanFile(hoverFile, { platform: "web" }).some((h) => h.rule === "hover-only"), false);

  const glassFile = path.join(tmpDir, "Glass.html");
  fs.writeFileSync(
    glassFile,
    '<div class="backdrop-blur-md">1</div>\n<div class="backdrop-blur-md">2</div>\n<div class="backdrop-blur-md">3</div>\n',
    "utf8"
  );
  assert.ok(scanFile(glassFile, { platform: "web" }).some((h) => h.rule === "glass-everywhere"));
});

test("reports zero findings on clean web and SwiftUI fixtures", () => {
  const webRes = scanPaths([path.join(FIXTURES, "clean/CleanPage.html")], { platform: "web" });
  assert.equal(webRes.summary.total, 0, `Unexpected web hits: ${JSON.stringify(webRes.findings)}`);

  const swiftRes = scanPaths([path.join(FIXTURES, "clean/CleanInvoicesView.swift")], { platform: "mobile" });
  assert.equal(swiftRes.summary.total, 0, `Unexpected Swift hits: ${JSON.stringify(swiftRes.findings)}`);
});

test("handles sibling cards, non-div cards, inner divs, multiline CSS focus, and multiline SwiftUI safe areas accurately", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-regressions-"));

  // Single-line sibling cards, <section class="card">, and BEM child classes (.eco-card-header) should NOT false-positive
  const siblingsFile = path.join(tmpDir, "Siblings.html");
  fs.writeFileSync(
    siblingsFile,
    '<div class="card"><div class="eco-card-header">✓ Ready</div></div>\n<div class="card">Two</div>\n<section class="card"><p>Three</p></section>\n<div class="card">Four</div>\n',
    "utf8"
  );
  const siblingHits = scanFile(siblingsFile, { platform: "web" });
  assert.equal(siblingHits.some((h) => h.rule === "nested-cards"), false);
  assert.equal(siblingHits.some((h) => h.rule === "emoji-icon"), false);

  // Nested card inside an inner <div> MUST still be caught
  const nestedInnerFile = path.join(tmpDir, "NestedInner.html");
  fs.writeFileSync(
    nestedInnerFile,
    '<div class="card">\n  <div class="header">Title</div>\n  <div class="card">Nested</div>\n</div>\n',
    "utf8"
  );
  assert.equal(scanFile(nestedInnerFile, { platform: "web" }).some((h) => h.rule === "nested-cards"), true);

  // Multiline CSS focus replacement should NOT false-positive
  const cssFile = path.join(tmpDir, "focus.css");
  fs.writeFileSync(
    cssFile,
    "button:focus-visible {\n  outline: none;\n  box-shadow: 0 0 0 2px var(--color-accent);\n}\n",
    "utf8"
  );
  assert.equal(scanFile(cssFile, { platform: "web" }).some((h) => h.rule === "focus-removed"), false);

  // Multiline SwiftUI background ignoresSafeArea should NOT false-positive
  const swiftFile = path.join(tmpDir, "Bg.swift");
  fs.writeFileSync(swiftFile, "Color(.systemBackground)\n  .ignoresSafeArea()\n", "utf8");
  assert.equal(scanFile(swiftFile, { platform: "mobile" }).some((h) => h.rule === "safe-area-off"), false);

  // Reordered Tailwind classes for icon-tile and status-dot still caught
  const twOrderFile = path.join(tmpDir, "Reordered.tsx");
  fs.writeFileSync(
    twOrderFile,
    '<div className="flex items-center bg-blue-500/10 rounded-lg w-10 h-10" />\n<span className="bg-emerald-500 rounded-full size-1.5" />\n',
    "utf8"
  );
  const twHits = new Set(scanFile(twOrderFile, { platform: "web" }).map((h) => h.rule));
  assert.ok(twHits.has("icon-tile"));
  assert.ok(twHits.has("status-dot"));
});

test("honors inline idnd-ignore without prose 'all' leak and enforces ignorePaths boundaries", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-ignore-"));
  const file = path.join(tmpDir, "Widget.tsx");
  fs.writeFileSync(
    file,
    [
      "export function Widget() {",
      "  // idnd-ignore buzzword-copy valid for all users",
      "  const title = <span className=\"uppercase tracking-widest\">Supercharge</span>;",
      "  return <div>{title}</div>;",
      "}"
    ].join("\n"),
    "utf8"
  );

  // buzzword-copy is ignored, but prose word "all" must NOT silence tracked-caps-label!
  const hits = scanFile(file, { platform: "web" });
  assert.equal(hits.some((h) => h.rule === "buzzword-copy"), false);
  assert.equal(hits.some((h) => h.rule === "tracked-caps-label"), true);

  // ignorePaths boundary: "src/legacy" ignores "src/legacy/A.html" but NOT "src/legacy-v2/B.html"
  fs.mkdirSync(path.join(tmpDir, "src", "legacy"), { recursive: true });
  fs.mkdirSync(path.join(tmpDir, "src", "legacy-v2"), { recursive: true });
  fs.writeFileSync(path.join(tmpDir, "src", "legacy", "A.html"), "<p>Oops!</p>\n", "utf8");
  fs.writeFileSync(path.join(tmpDir, "src", "legacy-v2", "B.html"), "<p>Oops!</p>\n", "utf8");
  fs.mkdirSync(path.join(tmpDir, ".idnd"), { recursive: true });
  fs.writeFileSync(
    path.join(tmpDir, ".idnd", "config.json"),
    JSON.stringify({ ignorePaths: ["./src/legacy/", ""] }),
    "utf8"
  );
  const res = scanPaths(["src"], { rootDir: tmpDir, platform: "web" });
  assert.equal(res.scannedFiles, 1);
  assert.equal(res.findings[0].file, "src/legacy-v2/B.html");
});

test("detectPlatform resolves mobile root from deeply nested file targets", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-platform-"));
  fs.writeFileSync(
    path.join(tmpDir, "package.json"),
    JSON.stringify({ dependencies: { expo: "52.0.0", "react-native": "0.76.0" } }),
    "utf8"
  );
  const deepDir = path.join(tmpDir, "src", "features", "auth", "screens", "login", "parts");
  fs.mkdirSync(deepDir, { recursive: true });
  const deepFile = path.join(deepDir, "Form.tsx");
  fs.writeFileSync(deepFile, "export const x = 1;\n", "utf8");

  assert.equal(detectPlatform(deepFile), "mobile");
});

test("CLI exits 2 on findings, 0 on clean, 1 on missing path, and respects --fail-on floor", () => {
  const slopRun = spawnSync(process.execPath, [CHECK_CLI, path.join(FIXTURES, "slop/web"), "--json"], {
    encoding: "utf8"
  });
  assert.equal(slopRun.status, 2);
  const parsed = JSON.parse(slopRun.stdout);
  assert.ok(parsed.summary.total > 0);

  const cleanRun = spawnSync(process.execPath, [CHECK_CLI, path.join(FIXTURES, "clean/CleanPage.html"), "--json"], {
    encoding: "utf8"
  });
  assert.equal(cleanRun.status, 0);

  const missingRun = spawnSync(process.execPath, [CHECK_CLI, "/nonexistent/idnd-path-xyz"], {
    encoding: "utf8"
  });
  assert.equal(missingRun.status, 1);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-failon-"));
  const reflexOnly = path.join(tmpDir, "Banner.html");
  fs.writeFileSync(reflexOnly, "<p class=\"uppercase tracking-widest\">Release</p>\n", "utf8");
  const floorOnlyRun = spawnSync(process.execPath, [CHECK_CLI, reflexOnly, "--fail-on", "floor", "--json"], {
    encoding: "utf8"
  });
  assert.equal(floorOnlyRun.status, 0);
  const reflexRun = spawnSync(process.execPath, [CHECK_CLI, reflexOnly, "--fail-on", "reflex", "--json"], {
    encoding: "utf8"
  });
  assert.equal(reflexRun.status, 2);
});

test("catches unloaded-font, debug-chrome-leak, middle-dot-meta, CSS status-dot, and panel/custom nested cards", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-v12-rules-"));

  const unloadedHtml = path.join(tmpDir, "Unloaded.html");
  fs.writeFileSync(
    unloadedHtml,
    [
      "<!doctype html><html><head>",
      "<style>body { font-family: \"Bricolage Grotesque\", sans-serif; }</style>",
      "</head><body><h1>Hearth</h1></body></html>"
    ].join("\n"),
    "utf8"
  );
  assert.equal(scanFile(unloadedHtml, { platform: "web" }).some((h) => h.rule === "unloaded-font"), true);

  const loadedHtml = path.join(tmpDir, "Loaded.html");
  fs.writeFileSync(
    loadedHtml,
    [
      "<!doctype html><html><head>",
      "<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Bricolage+Grotesque&display=swap\">",
      "<style>body { font-family: \"Bricolage Grotesque\", sans-serif; }</style>",
      "</head><body><h1>Hearth</h1></body></html>"
    ].join("\n"),
    "utf8"
  );
  assert.equal(scanFile(loadedHtml, { platform: "web" }).some((h) => h.rule === "unloaded-font"), false);

  const leakHtml = path.join(tmpDir, "Leak.html");
  fs.writeFileSync(
    leakHtml,
    [
      "<!doctype html><html><body>",
      "  <span>Preview state:</span>",
      "  <span>Sample timetable</span>",
      "  <p>Autumn Reduction · Batch 14 · Kyoto Stoneware</p>",
      "  <div class=\"panel\"><div class=\"glaze-card\">One</div></div>",
      "  <style>.live::before { content: \"\"; width: 6px; height: 6px; background: var(--accent); }</style>",
      "</body></html>"
    ].join("\n"),
    "utf8"
  );
  const leakHits = new Set(scanFile(leakHtml, { platform: "web" }).map((h) => h.rule));
  assert.ok(leakHits.has("debug-chrome-leak"));
  assert.ok(leakHits.has("middle-dot-meta"));
  assert.ok(leakHits.has("nested-cards"));
  assert.ok(leakHits.has("status-dot"));
});

test("mixed scans use the nearest project for each file and honor explicit overrides", (t) => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-mixed-"));
  t.after(() => fs.rmSync(rootDir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(rootDir, "package.json"), "{}");
  const deep = path.join("mobile", ...Array(12).fill("nested"));
  fs.mkdirSync(path.join(rootDir, deep), { recursive: true });
  fs.mkdirSync(path.join(rootDir, "web"));
  fs.writeFileSync(path.join(rootDir, "mobile/package.json"), '{"dependencies":{"expo":"*"}}');
  const content = '<TextInput onMouseEnter={show} />';
  fs.writeFileSync(path.join(rootDir, deep, "Address.tsx"), content);
  fs.writeFileSync(path.join(rootDir, "web", "Address.tsx"), content);

  const scan = (targets, platform) => scanPaths(targets, { rootDir, platform });
  const combined = scan(["web", "mobile"]);
  assert.equal(combined.platform, "mixed");
  assert.equal(combined.scannedFiles, 2);
  assert.deepEqual(combined.findings.map(hit => hit.rule), ["keyboard-cover", "hover-only"]);
  assert.ok(combined.findings.every(hit => hit.file.startsWith("mobile/")));
  assert.deepEqual(scan(["mobile", "web"]), combined);
  assert.deepEqual(scan([".", "mobile"]), combined);
  assert.equal(scan(["."], "web").summary.total, 0);
  assert.equal(scan(["."], "mobile").summary.total, 4);
});

test("CLI --sarif outputs valid SARIF v2.1.0 with rules and locations", () => {
  const res = spawnSync(process.execPath, [CHECK_CLI, path.join(FIXTURES, "slop/web"), "--sarif", "--platform", "web"], {
    encoding: "utf8"
  });
  assert.equal(res.status, 2);
  const sarif = JSON.parse(res.stdout);
  assert.equal(sarif.version, "2.1.0");
  assert.equal(sarif.runs[0].tool.driver.name, "idnd");
  assert.ok(sarif.runs[0].tool.driver.rules.length > 0);
  assert.ok(sarif.runs[0].results.length > 0);
  assert.ok(sarif.runs[0].results[0].locations[0].physicalLocation.region.startLine >= 1);
});

test("CLI rejects invalid --platform and --fail-on values", () => {
  const badPlatform = spawnSync(process.execPath, [CHECK_CLI, ".", "--platform", "desktop"], { encoding: "utf8" });
  assert.equal(badPlatform.status, 1);
  assert.match(badPlatform.stderr, /Invalid --platform/);
  const badFailOn = spawnSync(process.execPath, [CHECK_CLI, ".", "--fail-on", "all"], { encoding: "utf8" });
  assert.equal(badFailOn.status, 1);
  assert.match(badFailOn.stderr, /Invalid --fail-on/);
  const missingVal = spawnSync(process.execPath, [CHECK_CLI, "--platform"], { encoding: "utf8" });
  assert.equal(missingVal.status, 1);
  assert.match(missingVal.stderr, /--platform requires a value/);
  const unknownFlag = spawnSync(process.execPath, [CHECK_CLI, "--unknown-flag"], { encoding: "utf8" });
  assert.equal(unknownFlag.status, 1);
  assert.match(unknownFlag.stderr, /Unknown option/);
});

test("CLI --init creates .idnd/config.json without overwriting existing config", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-init-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const first = spawnSync(process.execPath, [CHECK_CLI, "--init"], { cwd: dir, encoding: "utf8" });
  assert.equal(first.status, 0);
  const cfgPath = path.join(dir, ".idnd/config.json");
  assert.ok(fs.existsSync(cfgPath));
  fs.writeFileSync(cfgPath, '{"ignoreRules":["status-dot"],"ignorePaths":[]}');
  const second = spawnSync(process.execPath, [CHECK_CLI, "--init"], { cwd: dir, encoding: "utf8" });
  assert.equal(second.status, 0);
  assert.match(second.stdout, /Already exists/);
  assert.deepEqual(JSON.parse(fs.readFileSync(cfgPath, "utf8")).ignoreRules, ["status-dot"]);
});

test("CLI skips broken symlinks, scans root dirs named build, and honors colon idnd-ignore", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "idnd-edge-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const buildRoot = path.join(dir, "build");
  fs.mkdirSync(buildRoot);
  fs.writeFileSync(path.join(buildRoot, "Page.html"), '<!-- idnd-ignore: clickable-div -->\n<div onClick="go()">Go</div>');
  fs.symlinkSync(path.join(buildRoot, "missing-target.html"), path.join(buildRoot, "broken.html"));
  const res = scanPaths(["."], { rootDir: buildRoot, platform: "web" });
  assert.equal(res.scannedFiles, 1);
  assert.equal(res.summary.total, 0);
});
