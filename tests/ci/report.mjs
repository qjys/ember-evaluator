import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { groups } from "./inventory.mjs";

const totals = new Map();
const errors = [];
const rows = [];
const times = [];
const files = [];
let kernel;
let start = Infinity;
let end = 0;
let seconds = 0;
for (const [group, expected] of Object.entries(groups)) {
  const path = ".scratch/functional/" + group + "-summary.json";
  if (!existsSync(path)) {
    errors.push("Missing result for " + group);
    continue;
  }
  const report = JSON.parse(readFileSync(path, "utf8"));
  if (report.group !== group || !report.files.some(file => file.passed)) errors.push("Empty or incorrect group " + group);
  if (JSON.stringify(report.files.map(entry => entry.file).sort()) !== JSON.stringify([...expected].sort())) {
    errors.push("Discovery mismatch in " + group);
  }
  start = Math.min(start, report.started - report.prepared * 1000);
  end = Math.max(end, report.started + report.seconds * 1000);
  seconds += report.prepared + report.seconds;
  if (group === "unit") kernel = report.kernel;
  errors.push(...report.failures);
  files.push(...report.files);
  times.push(`| ${group} | ${report.prepared}s | ${report.seconds}s | ${report.files.length} |`);
}

function component(file) {
  if (/telemetry|profiling|msprof/.test(file)) return "Telemetry";
  if (/agentx|recommendation|inference/.test(file)) return "Inference";
  if (/kernel|operator/.test(file)) return "Operator";
  if (/config|profile|playbook/.test(file)) return "Configuration";
  if (/plugin|registry/.test(file)) return "Plugins";
  if (/resume|retry|recovery|store|persist|attempt/.test(file)) return "Recovery and storage";
  if (/harness|solver|agent|harbor|benchmark|gsm8k|swe/.test(file)) return "Harness";
  return "Framework and other components";
}
for (const entry of files) {
  const key = component(entry.file);
  const counts = totals.get(key) ?? { passed: 0, failed: 0, skipped: 0 };
  for (const name of Object.keys(counts)) counts[name] += entry[name];
  totals.set(key, counts);
  if (entry.skipped) rows.push(`| ${entry.file} | ${entry.skipped} | ${entry.reason ?? "UNEXPECTED"} |`);
}
if (!kernel?.count) errors.push("No Python kernel results");
if (process.env.TEST_RESULT !== "success") errors.push("Matrix " + process.env.TEST_RESULT);
console.log("## Evaluator Functional CI", errors.length ? "FAIL" : "PASS");
console.log("\n| Area (by suite name) | Passed | Failed | Skipped |\n| --- | ---: | ---: | ---: |");
for (const [area, counts] of totals) console.log(`| ${area} | ${counts.passed} | ${counts.failed} | ${counts.skipped} |`);
if (kernel) console.log(`| Python kernel | ${kernel.count - kernel.skipped} | 0 | ${kernel.skipped} |`);
console.log("\n| Group | Setup | Tests | Files |\n| --- | ---: | ---: | ---: |");
console.log(times.join("\n"));
if (end) console.log("\nFirst setup to last test", Math.ceil((end - start) / 1000), "s · Combined setup and test time", seconds, "s");
console.log("\nOffline execution · 0 model credentials · 0 hardware accelerators");
if (kernel?.skipped) console.log("\nDEFERRED · Python storage semantics requires CPU PyTorch.");
console.log("\n### Slowest suites\n");
for (const entry of files.sort((a, b) => b.ms - a.ms).slice(0, 8)) console.log("-", entry.file, entry.ms, "ms");
console.log("\nDEFERRED · Full AgentX, Git/Docker, DSH and CPU PyTorch run daily.");
console.log("\nNOT COVERED · Real hardware, commercial models and external runtimes outside the daily set.");
console.log("\n<details><summary>Platform and environment exclusions</summary>\n\n| File | Skipped | Environment |\n| --- | ---: | --- |");
console.log(rows.join("\n"), "\n\n</details>");
for (const error of errors) console.log("-", String(error).replace(/[<>\r\n]/g, " ").slice(0, 200));
assert.equal(errors.length, 0, "Required functional checks failed");
