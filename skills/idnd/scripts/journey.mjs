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

export function parseViewport(size) {
  if (!/^[1-9]\d{0,3}x[1-9]\d{0,3}$/.test(size)) throw new Error(`Invalid viewport: ${size}`);
  const [width, height] = size.split("x").map(Number);
  if (width > 4096 || height > 4096) throw new Error("Maximum viewport dimension is 4096.");
  return { width, height };
}

export function parseTimeout(value) {
  const ms = Number(value);
  if (!Number.isInteger(ms) || ms < 100 || ms > 120000) {
    throw new Error("Use --timeout 100 through 120000 (ms).");
  }
  return ms;
}

export async function auditAccessibility(page) {
  const issues = await page.evaluate(() => {
    const problems = [];
    if (!document.documentElement.getAttribute("lang")?.trim()) {
      problems.push("Missing non-empty lang attribute on <html>.");
    }
    if (!document.querySelector("main, [role='main']")) {
      problems.push("Missing <main> landmark.");
    }
    if (!document.querySelector("h1, [role='heading'][aria-level='1']")) {
      problems.push("Missing <h1> heading.");
    }
    const isVisible = el => {
      if (el.closest("[aria-hidden='true'], [inert]")) return false;
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 || rect.height > 0;
    };
    const hasLabelledBy = el => {
      const ids = el.getAttribute("aria-labelledby")?.trim();
      if (!ids) return false;
      return ids.split(/\s+/).some(id => Boolean(document.getElementById(id)?.textContent?.trim()));
    };
    const labelFor = el => {
      if (el.getAttribute("aria-label")?.trim()) return true;
      if (hasLabelledBy(el)) return true;
      if (el.getAttribute("title")?.trim()) return true;
      if (el.closest("label")?.textContent?.trim()) return true;
      if (el.id) {
        const linked = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        if (linked?.textContent?.trim()) return true;
      }
      return false;
    };
    if (document.documentElement.scrollWidth > window.innerWidth + 1) {
      problems.push(`Horizontal overflow detected (${document.documentElement.scrollWidth}px > ${window.innerWidth}px).`);
    }
    for (const img of document.querySelectorAll("img")) {
      if (isVisible(img) && !img.hasAttribute("alt")) {
        problems.push(`Image missing alt attribute: ${img.getAttribute("src") || "(inline)"}`);
      }
    }
    const nonLabelInputs = new Set(["hidden", "submit", "button", "reset", "image"]);
    for (const control of document.querySelectorAll("input, select, textarea")) {
      if (!isVisible(control)) continue;
      if (control.tagName === "INPUT") {
        const type = (control.getAttribute("type") || "text").toLowerCase();
        if (nonLabelInputs.has(type)) {
          if (type === "image") {
            const hasAlt = Boolean(control.getAttribute("alt")?.trim() || control.getAttribute("aria-label")?.trim() || hasLabelledBy(control));
            if (!hasAlt) problems.push("Image input missing accessible name (alt or aria-label).");
          } else if (type !== "hidden") {
            const hasName = Boolean(control.getAttribute("value")?.trim() || control.getAttribute("aria-label")?.trim() || hasLabelledBy(control) || control.getAttribute("title")?.trim());
            if (!hasName) problems.push(`Input type="${type}" missing accessible name.`);
          }
          continue;
        }
      }
      if (!labelFor(control)) {
        problems.push(`Form control missing accessible label: <${control.tagName.toLowerCase()}>`);
      }
    }
    for (const action of document.querySelectorAll("button, a[href]")) {
      if (!isVisible(action)) continue;
      const hasText = Boolean(action.textContent?.trim());
      const hasAria = Boolean(action.getAttribute("aria-label")?.trim() || hasLabelledBy(action) || action.getAttribute("title")?.trim());
      const hasAltImg = Boolean(action.querySelector("img[alt]:not([alt='']), svg[aria-label]"));
      if (!hasText && !hasAria && !hasAltImg) {
        problems.push(`Interactive <${action.tagName.toLowerCase()}> missing accessible name.`);
      }
    }
    return problems;
  });
  if (issues.length > 0) throw new Error(issues.join(" "));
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

  const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  return { browser, expect: playwright.expect };
}

export async function runJourney({ browser, expect, url, task, taskName, viewport, out, snapshots = false, a11y = false, timeout = 5000 }) {
  const context = await browser.newContext({ viewport });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(timeout);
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
      const response = await page.goto(url.href, { waitUntil: "domcontentloaded", timeout });
      if (!response?.ok()) throw new Error(`Navigation returned HTTP ${response?.status() ?? "unknown"}`);
    });
    if (!stopped) {
      try {
        await task({ page, expect, step, check });
        if (report.steps.length === 1) throw new Error("The task did not register any steps.");
        if (a11y) await check("Accessibility baseline", () => auditAccessibility(page));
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
