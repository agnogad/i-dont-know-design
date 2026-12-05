#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { detectPlatform } from "./check.mjs";

const usage = "Usage: idnd doctor [project-directory] [--json]";

export function diagnose(directory = ".") {
  const root = path.resolve(directory);
  const exists = fs.existsSync(root);
  const major = Number(process.versions.node.split(".")[0]);
  const node = { version: process.version, ok: major >= 18 };
  const platform = exists ? detectPlatform(root) : null;

  const configPath = path.join(root, ".idnd/config.json");
  let config = { exists: false, valid: true, path: ".idnd/config.json" };
  if (exists && fs.existsSync(configPath)) {
    config.exists = true;
    try {
      const parsed = JSON.parse(fs.readFileSync(configPath, "utf8"));
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        config.valid = false;
        config.error = "expected a JSON object";
      } else if (
        (parsed.ignoreRules !== undefined && !Array.isArray(parsed.ignoreRules)) ||
        (parsed.ignorePaths !== undefined && !Array.isArray(parsed.ignorePaths))
      ) {
        config.valid = false;
        config.error = "ignoreRules and ignorePaths must be arrays";
      }
    } catch (err) {
      config.valid = false;
      config.error = err.message;
    }
  }

  const briefs = exists
    ? [".idnd/project.md", "DESIGN.md", "design.md"].filter(f => fs.existsSync(path.join(root, f)))
    : [];
  let playwrightInstalled = false;
  if (exists) {
    try {
      const req = createRequire(path.join(root, "package.json"));
      req.resolve("playwright/test");
      playwrightInstalled = true;
    } catch {
      playwrightInstalled = false;
    }
  }
  const chromiumEnv = process.env.CHROMIUM_PATH || null;
  const chromiumPathOk = chromiumEnv ? fs.existsSync(chromiumEnv) : null;

  return {
    root,
    exists,
    ok: exists && node.ok && config.valid && (chromiumPathOk !== false),
    node,
    platform,
    config,
    briefs,
    playwright: { installed: playwrightInstalled, chromiumPath: chromiumEnv, chromiumPathOk }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: { json: { type: "boolean" }, help: { type: "boolean", short: "h" } }
    });
    if (values.help) {
      console.log(usage);
      process.exit(0);
    }
    if (positionals.length > 1) throw new Error(usage);
    const report = diagnose(positionals[0] || ".");
    if (values.json) console.log(JSON.stringify(report, null, 2));
    else {
      console.log(`idnd doctor — ${report.root}`);
      if (!report.exists) {
        console.log("  Directory:  missing");
      } else {
        console.log(`  Node.js:    ${report.node.version} (${report.node.ok ? "ok" : "needs >=18"})`);
        console.log(`  Platform:   ${report.platform}`);
        console.log(`  Config:     ${report.config.exists ? (report.config.valid ? "valid" : `invalid (${report.config.error})`) : "none (optional)"}`);
        console.log(`  Briefs:     ${report.briefs.length ? report.briefs.join(", ") : "none"}`);
        console.log(`  Playwright: ${report.playwright.installed ? "installed" : "not installed (only needed for verify/compare)"}`);
        if (report.playwright.chromiumPath) {
          console.log(`  Chromium:   ${report.playwright.chromiumPath} (${report.playwright.chromiumPathOk ? "ok" : "missing"})`);
        }
      }
    }
    process.exitCode = report.ok ? 0 : 1;
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
