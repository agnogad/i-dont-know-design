import test from "node:test";
import assert from "node:assert/strict";
import { compareSteps, gate, renderComparison } from "../skills/idnd/scripts/comparison.mjs";

const pass = "passed", fail = "failed";
const runs = statuses => statuses.map((status, i) => ({
  file: `run-${i}/report.json`, steps: [{ name: "Save", status }]
}));
const row = (base, candidate) => compareSteps(runs(base), runs(candidate))[0];

test("stable verdicts distinguish improvements, regressions and existing failures", () => {
  assert.equal(row([pass, pass], [fail, fail]).verdict, "regressed");
  assert.equal(row([fail, fail], [pass, pass]).verdict, "fixed");
  assert.equal(row([fail, fail], [fail, fail]).verdict, "still failing");
  assert.equal(gate([row([fail], [fail]), row([pass], [pass])]).exitCode, 0);
});

test("mixed observations remain inconclusive, with confirmed regressions taking precedence", () => {
  const uncertain = row([fail, pass], [fail, fail]);
  assert.equal(uncertain.verdict, "unstable");
  assert.equal(row([pass, pass], [pass, fail]).verdict, "unstable");
  assert.equal(gate([uncertain]).exitCode, 3);
  assert.equal(gate([uncertain, row([pass], [fail])]).exitCode, 2);
});

test("missing, skipped, and duplicate step names cannot establish a fix", () => {
  const baseline = runs([fail]);
  const candidate = runs([pass]);
  for (const steps of [[], [{ name: "Save", status: "skipped" }], [...candidate[0].steps, ...candidate[0].steps]]) {
    const result = compareSteps(baseline, [{ file: "run/report.json", steps }]);
    assert.equal(result[0].verdict, "unmeasured");
  }
});

test("setup failures cannot be counted as repaired user journeys", () => {
  for (const name of ["Open the page", "Run task module"]) {
    const side = status => [{ file: "run/report.json", steps: [{ name, status }] }];
    assert.equal(compareSteps(side(fail), side(pass))[0].verdict, "unmeasured");
  }
});

test("offline report escapes task text and links to the correct run's evidence", () => {
  const side = [{ file: "run-a/report.json", steps: [
    { name: "<script>", status: fail, screenshot: "step-1.png", error: "<invalid>" }
  ] }];
  const steps = compareSteps(side, side);
  const html = renderComparison({ profiles: [{ viewport: { width: 320, height: 640 }, steps }],
    status: "no regression", task: "demo", repeat: 1, baseline: "baseline", candidate: "candidate" });
  assert.ok(html.includes("run-a/step-1.png"));
  assert.ok(html.includes("&lt;invalid&gt;"));
  assert.ok(!html.includes("<script>"));
});
