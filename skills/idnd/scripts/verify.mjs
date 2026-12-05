#!/usr/bin/env node
import path from "node:path";
import { parseArgs } from "node:util";
import { launchBrowser, loadTask, parseTimeout, parseViewport, runJourney } from "./journey.mjs";

const usage = "Usage: idnd verify <url> --task <address-before|address-after|./task.mjs> [--viewport WIDTHxHEIGHT] [--timeout <ms>] [--a11y] [--out <dir>] [--json]";

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      task: { type: "string" }, viewport: { type: "string", default: "320x640" },
      timeout: { type: "string", default: "5000" },
      a11y: { type: "boolean" }, out: { type: "string", default: ".idnd/verify" },
      json: { type: "boolean" }, help: { type: "boolean", short: "h" }
    }
  });
  if (values.help) {
    console.log(usage);
    return 0;
  }
  if (positionals.length !== 1 || !values.task) throw new Error(usage);
  const url = new URL(positionals[0]);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Use an HTTP or HTTPS URL.");
  const viewport = parseViewport(values.viewport);
  const timeout = parseTimeout(values.timeout);
  const task = await loadTask(values.task);

  const { browser, expect } = await launchBrowser();
  try {
    const report = await runJourney({
      browser, expect, url, task, taskName: values.task, viewport, out: values.out, a11y: Boolean(values.a11y), timeout
    });
    if (values.json) console.log(JSON.stringify(report, null, 2));
    else {
      for (const entry of report.steps) {
        console.log(`[${entry.status}] ${entry.name}`);
        if (entry.error) console.log(entry.error);
        if (entry.screenshot) console.log(path.join(path.dirname(report.reportPath), entry.screenshot));
      }
      console.log(`Report: ${report.reportPath}`);
    }
    return report.status === "passed" ? 0 : 2;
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
