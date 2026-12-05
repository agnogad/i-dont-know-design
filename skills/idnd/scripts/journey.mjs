import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { addressTask } from "./tasks/address.mjs";

export async function loadTask(name) {
  if (name === "address-before") return addressTask("Before");
  if (name === "address-after") return addressTask("After");
  if (!name.endsWith(".mjs")) throw new Error(`Unknown task: ${name}. Use an address task or a local .mjs task.`);
  const { default: task } = await import(pathToFileURL(path.resolve(name)).href);
  if (typeof task !== "function") throw new Error("A task module must export a default async function.");
  return task;
}

export async function launchBrowser() {
  const requireFromProject = createRequire(path.resolve("package.json"));
  let playwright;
  try {
    playwright = requireFromProject("playwright/test");
  } catch (error) {
    if (error.code !== "MODULE_NOT_FOUND") throw error;
    throw new Error("Run npm install -D playwright and npx playwright install chromium in the project where you run verify.");
  }

  const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  return { browser, expect: playwright.expect };
}

export async function runJourney({ browser, expect, url, task, taskName, viewport, out, snapshots = false }) {
  const context = await browser.newContext({ viewport });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const parent = path.resolve(out);
    await fs.mkdir(parent, { recursive: true });
    const dir = await fs.mkdtemp(path.join(parent, "run-"));
    const report = { url: url.href, task: taskName, viewport, steps: [] };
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
        if (stopOnFailure) stopped = true;
      }
      if (entry.status === "failed" || snapshots) {
        const filename = `step-${report.steps.length}.png`;
        try {
          await page.screenshot({ path: path.join(dir, filename), timeout: 5000 });
          entry.screenshot = filename;
        } catch (captureError) {
          entry.screenshotError = captureError.message;
        }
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
        await task({ page, expect, step, check });
        if (report.steps.length === 1) throw new Error("The task did not register any steps.");
      } catch (error) {
        await record("Run task module", async () => { throw error; }, true);
      }
    }
    report.status = report.steps.some(entry => entry.status === "failed") ? "failed" : "passed";
    report.reportPath = path.join(dir, "report.json");
    const json = JSON.stringify(report, null, 2);
    await fs.writeFile(report.reportPath, json + "\n");
    return report;
  } finally {
    await context.close();
  }
}
