const { test, expect } = require("@playwright/test");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

for (const edition of ["before", "after"]) {
  test(`verify CLI reports the ${edition} address flow`, async ({ baseURL }, testInfo) => {
    const cli = path.resolve(__dirname, "../../../bin/install.js");
    const run = spawnSync(process.execPath, [cli, "verify", baseURL, "--task", `address-${edition}`,
      "--json", "--out", testInfo.outputPath("verify")], { encoding: "utf8" });
    expect(run.status, run.stderr).toBe(edition === "before" ? 2 : 0);
    const report = JSON.parse(run.stdout);
    expect(JSON.parse(fs.readFileSync(report.reportPath, "utf8"))).toEqual(report);
    expect(report.steps.at(-1).status).toBe("passed");
    const failures = report.steps.filter(step => step.status === "failed");
    if (edition === "before") {
      expect(failures).toHaveLength(1);
      expect(failures[0].name).toContain("Return focus");
      const screenshot = fs.readFileSync(path.join(path.dirname(report.reportPath), failures[0].screenshot));
      expect(screenshot.subarray(1, 4).toString()).toBe("PNG");
    } else {
      expect(failures).toHaveLength(0);
    }
  });
}
