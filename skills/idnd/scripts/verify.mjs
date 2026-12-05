#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { addressTask } from "./tasks/address.mjs";

const usage = "Usage: idnd verify <url> --task <address-before|address-after|./task.mjs> [--out <dir>] [--json]";

async function loadTask(name) {
  if (name === "address-before") return addressTask("Before");
  if (name === "address-after") return addressTask("After");
  if (!name.endsWith(".mjs")) throw new Error(`Unknown task: ${name}. ${usage}`);
  const { default: task } = await import(pathToFileURL(path.resolve(name)).href);
  if (typeof task !== "function") throw new Error("A task module must export a default async function.");
  return task;
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      task: { type: "string" }, out: { type: "string", default: ".idnd/verify" },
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
  const task = await loadTask(values.task);

  const requireFromProject = createRequire(path.resolve("package.json"));
  let playwright;
  try {
    playwright = requireFromProject("playwright/test");
  } catch (error) {
    if (error.code !== "MODULE_NOT_FOUND") throw error;
    throw new Error("Run npm install -D playwright and npx playwright install chromium in the project where you run verify.");
  }

  const viewport = { width: 320, height: 640 };
  const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport });
    page.setDefaultTimeout(5000);
    const parent = path.resolve(values.out);
    await fs.mkdir(parent, { recursive: true });
    const dir = await fs.mkdtemp(path.join(parent, "run-"));
    const report = { url: url.href, task: values.task, viewport, steps: [] };
    let stopped = false;
    async function record(name, action, stopOnFailure) {
      const entry = { name, status: "passed" };
      report.steps.push(entry);
      if (stopped) {
        entry.status = "skipped";
        return;
      }
      try {
        await action();
      } catch (error) {
        entry.status = "failed";
        entry.error = String(error.message ?? error).replace(/\x1b\[[0-9;]*m/g, "");
        const filename = `step-${report.steps.length}.png`;
        try {
          await page.screenshot({ path: path.join(dir, filename), timeout: 5000 });
          entry.screenshot = filename;
        } catch (captureError) {
          entry.screenshotError = captureError.message;
        }
        if (stopOnFailure) stopped = true;
      }
    }
    const step = (name, action) => record(name, action, true);
    const check = (name, action) => record(name, action, false);
    await step("Open the page", async () => {
      const response = await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 20000 });
      if (!response?.ok()) throw new Error(`Navigation returned HTTP ${response?.status() ?? "unknown"}`);
    });
    if (!stopped) {
      try {
        await task({ page, expect: playwright.expect, step, check });
        if (report.steps.length === 1) throw new Error("The task did not register any steps.");
      } catch (error) {
        await record("Run task module", async () => { throw error; }, true);
      }
    }
    report.status = report.steps.some(entry => entry.status === "failed") ? "failed" : "passed";
    report.reportPath = path.join(dir, "report.json");
    const json = JSON.stringify(report, null, 2);
    await fs.writeFile(report.reportPath, json + "\n");
    if (values.json) console.log(json);
    else {
      for (const entry of report.steps) {
        console.log(`[${entry.status}] ${entry.name}`);
        if (entry.error) console.log(entry.error);
        if (entry.screenshot) console.log(path.join(dir, entry.screenshot));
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
