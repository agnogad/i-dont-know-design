#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { launchBrowser, loadTask, runJourney } from "./journey.mjs";
import { compareSteps, gate, renderComparison } from "./comparison.mjs";

const usage = "Usage: idnd compare <baseline-url> <candidate-url> --task <name|./task.mjs> [--repeat 1..10] [--viewport WIDTHxHEIGHT ...] [--out <dir>] [--json]";

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true, options: {
      task: { type: "string" }, repeat: { type: "string", default: "2" },
      viewport: { type: "string", multiple: true }, out: { type: "string", default: ".idnd/verify" },
      json: { type: "boolean" }, help: { type: "boolean", short: "h" }
    }
  });
  if (values.help) { console.log(usage); return 0; }
  if (!values.task || positionals.length !== 2) throw new Error(usage);
  const urls = positionals.map(value => {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol)) throw new Error("Use HTTP or HTTPS URLs.");
    return url;
  });
  const repeat = Number(values.repeat);
  if (!Number.isInteger(repeat) || repeat < 1 || repeat > 10) throw new Error("Use --repeat 1 through 10.");
  const viewports = [...new Set(values.viewport ?? ["320x640", "1280x800"])].map(size => {
    if (!/^[1-9]\d{0,3}x[1-9]\d{0,3}$/.test(size)) throw new Error(`Invalid viewport: ${size}`);
    const [width, height] = size.split("x").map(Number);
    if (width > 4096 || height > 4096) throw new Error("Maximum viewport dimension is 4096.");
    return { width, height };
  });
  const task = await loadTask(values.task);
  const { browser, expect } = await launchBrowser();
  try {
    const parent = path.resolve(values.out);
    await fs.mkdir(parent, { recursive: true });
    const dir = await fs.mkdtemp(path.join(parent, "comparison-"));
    const report = { task: values.task, baseline: urls[0].href, candidate: urls[1].href, repeat, profiles: [] };
    for (const viewport of viewports) {
      const sides = [[], []];
      for (let round = 0; round < repeat; round++) {
        // Alternate the first revision to avoid always warming the server with the baseline.
        for (const side of round % 2 === 0 ? [0, 1] : [1, 0]) {
          const result = await runJourney({
            browser, expect, url: urls[side], task, taskName: values.task, viewport, out: dir, snapshots: round === 0
          });
          const file = path.relative(dir, result.reportPath).split(path.sep).join("/");
          sides[side].push({ file, steps: result.steps });
        }
      }
      report.profiles.push({ viewport, steps: compareSteps(...sides) });
    }
    Object.assign(report, gate(report.profiles.flatMap(profile => profile.steps)));
    report.reportPath = path.join(dir, "comparison.json");
    const json = JSON.stringify(report, null, 2);
    await fs.writeFile(report.reportPath, json + "\n");
    const htmlPath = path.join(dir, "index.html");
    await fs.writeFile(htmlPath, renderComparison(report));
    if (values.json) console.log(json);
    else {
      for (const { viewport, steps } of report.profiles) {
        console.log(`\n${viewport.width} × ${viewport.height}`);
        for (const row of steps) console.log(`  [${row.verdict}] ${row.name}`);
      }
      console.log(`\n${report.status} · ${htmlPath}`);
    }
    return report.exitCode;
  } finally {
    await browser.close();
  }
}

try {
  process.exitCode = await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
