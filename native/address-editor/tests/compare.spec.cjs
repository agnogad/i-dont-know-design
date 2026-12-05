const { test, expect } = require("@playwright/test");
const { execFile } = require("node:child_process");
const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const { promisify } = require("node:util");

test("compare detects a mobile-only regression and intermittent failures independently", async ({}, testInfo) => {
  test.setTimeout(60000);
  let visits = 0;
  const server = http.createServer((req, res) => {
    const candidate = req.url === "/candidate";
    if (candidate) visits++;
    const message = candidate && visits % 2 === 0 ? "Loading" : "Ready";
    const css = candidate ? "@media(max-width:400px){button{display:none}}" : "";
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(`<style>${css}</style><button>Save</button><p>${message}</p>`);
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  try {
    const dir = testInfo.outputPath("comparison");
    await fs.mkdir(dir, { recursive: true });
    const task = path.join(dir, "test-task.mjs");
    await fs.writeFile(task, `export default async function ({ page, step, check, expect }) {
      await step("Clean browser session", async () => {
        const previous = await page.evaluate(() => {
          const previous = localStorage.getItem("visited");
          localStorage.setItem("visited", "yes");
          return previous;
        });
        expect(previous).toBeNull();
      });
      await check("Save is visible", async () => expect(await page.getByRole("button").isVisible()).toBe(true));
      await check("Ready", async () => expect(await page.locator("p").textContent()).toBe("Ready"));
    }`);
    const origin = `http://127.0.0.1:${server.address().port}`;
    const cli = path.resolve(__dirname, "../../../bin/install.js");
    const run = await promisify(execFile)(process.execPath,
      [cli, "compare", origin + "/baseline", origin + "/candidate", "--task", task, "--out", dir, "--json"])
      .catch(error => error);
    expect(run.code, run.stderr).toBe(2);
    const report = JSON.parse(run.stdout);
    expect(report.exitCode).toBe(2);
    const [mobile, desktop] = report.profiles;
    expect(mobile.steps.map(step => step.verdict)).toEqual(["passed", "passed", "regressed", "unstable"]);
    expect(desktop.steps.map(step => step.verdict)).toEqual(["passed", "passed", "passed", "unstable"]);
    const root = path.dirname(report.reportPath);
    await fs.access(path.join(root, "index.html"));
    const evidence = mobile.steps[2].candidate;
    expect(evidence).toHaveLength(2);
    for (const item of evidence) {
      await fs.access(path.join(root, item.image));
      await fs.access(path.join(root, item.report));
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
