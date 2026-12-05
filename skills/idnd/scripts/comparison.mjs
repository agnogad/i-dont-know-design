// Counts describe observations from independent browser contexts at one viewport.
function observations(runs, name) {
  return runs.map(run => {
    const matches = run.steps.filter(step => step.name === name);
    if (matches.length !== 1) return { status: matches.length ? "ambiguous" : "missing", report: run.file };
    const step = matches[0];
    const observation = { status: step.status, report: run.file };
    if (step.error) observation.error = step.error;
    if (step.screenshot) observation.image = run.file.replace(/report\.json$/, step.screenshot);
    return observation;
  });
}

function verdict(name, baseline, candidate) {
  const statuses = side => new Set(side.map(item => item.status));
  const left = statuses(baseline);
  const right = statuses(candidate);
  if ([...left, ...right].some(status => !["passed", "failed"].includes(status))) return "unmeasured";
  if (left.size !== 1 || right.size !== 1) return "unstable";
  if (name === "Run task module" || (name === "Open the page" && left.has("failed"))) return "unmeasured";
  if (left.has("passed")) return right.has("passed") ? "passed" : "regressed";
  return right.has("passed") ? "fixed" : "still failing";
}

export function compareSteps(baseline, candidate) {
  const names = new Set([...baseline, ...candidate].flatMap(run => run.steps.map(step => step.name)));
  return Array.from(names, name => {
    const before = observations(baseline, name);
    const after = observations(candidate, name);
    return { name, verdict: verdict(name, before, after), baseline: before, candidate: after };
  });
}

export function gate(rows) {
  if (rows.some(row => row.verdict === "regressed")) return { status: "regression", exitCode: 2 };
  if (rows.some(row => ["unmeasured", "unstable"].includes(row.verdict))) {
    return { status: "inconclusive", exitCode: 3 };
  }
  return { status: "no regression", exitCode: 0 };
}

const escape = value => String(value).replace(/[&<>"']/g, ch =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

function evidence(items) {
  return items.map((item, index) => {
    const image = item.image ? `<a href="${escape(item.image)}"><img loading="lazy" src="${escape(item.image)}" alt="Viewport at this step, run ${index + 1}"></a>` : "";
    const error = item.error ? `<pre>${escape(item.error)}</pre>` : "";
    return `<details${index === 0 && item.status === "failed" ? " open" : ""}><summary>Run ${index + 1} · ${escape(item.status)}</summary>
      <a href="${escape(item.report)}">Run report</a>${image}${error}</details>`;
  }).join("");
}

export function renderComparison(report) {
  const sections = report.profiles.map(({ viewport, steps }) => {
    const rows = steps.map(step => `<tr><th scope="row">${escape(step.name)}</th>
<td><strong>${escape(step.verdict)}</strong></td><td>${evidence(step.baseline)}</td><td>${evidence(step.candidate)}</td></tr>`).join("");
    return `<section><h2>${viewport.width} × ${viewport.height}</h2><div class="scroll"><table>
<thead><tr><th>Task step</th><th>Change</th><th>Baseline</th><th>Candidate</th></tr></thead>
<tbody>${rows}</tbody></table></div></section>`;
  }).join("");
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Journey comparison</title><style>
:root{font:16px/1.5 system-ui;color:#192d27;background:#fafaf7}body{max-width:76rem;margin:auto;padding:2rem 1rem}
h1,h2{line-height:1.15}h2{margin-top:2rem}p{overflow-wrap:anywhere}.scroll{overflow-x:auto}
table{width:100%;border-collapse:collapse;background:white}th,td{text-align:left;vertical-align:top;padding:.7rem;border-bottom:1px solid #cbd2cd}
details img{display:block;width:100%;max-width:22rem;height:auto;margin:.5rem 0}thead{background:#e7ede6}summary{cursor:pointer;white-space:nowrap}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-width:32rem}a{color:#125445}
</style><main><h1>Journey comparison</h1><p><strong>${escape(report.status)}</strong> · ${escape(report.task)} · ${report.repeat} run(s) per revision and viewport</p>
<p>Baseline: ${escape(report.baseline)}<br>Candidate: ${escape(report.candidate)}</p>${sections}</main></html>\n`;
}
