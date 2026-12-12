import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { redactDiagnostic } from "../../dist/core/errors/diagnostics.js";
import { groups, nightly } from "./inventory.mjs";

// Limits from Linux discovery. A missing Python, OpenSSL or Poppler is never optional.
const exceptions = new Map();
function defer(reason, files, directory = "integration") {
  for (const [name, limit] of Object.entries(files)) exceptions.set(`tests/${directory}/${name}.test.ts`, { reason, limit });
}
defer("Windows", { "hermes-runtime": 1 }, "unit");
defer("Windows", { "docker-command": 1, "retry-control": 1, "runtime-paths-windows": 1 });
defer("Daily Docker", { "harbor-docker": 6, "harbor-multistep-docker": 1, "workspace-transfer-docker": 3 });
defer("Docker / Compose specialist", {
  "docker-arm64": 2, "docker-base-image": 1, "docker-cpu": 2, "docker-evidence-ownership": 7,
  "docker-main-only": 3, "docker-node-path-docker": 1, "docker-phase-permissions": 4, "docker-pull-proxy": 1,
  "docker-retained-images": 1, "docker-runtime-ca": 1, "docker-runtime-upload": 3, "docker-runtime-user": 1,
  "docker-solver-permissions": 1, "docker-task-archive": 1, "docops-verification": 1, "dsh-docker-tool-outputs": 2,
  "harbor-compose-docker": 2, "harbor-compose-timeout-docker": 2, "live-progress-docker": 1, "multimodal-docker": 1,
  "network-allowlist-docker": 1, "officeqa-docker": 2, "workspace-baseline-symlinks": 1,
});
defer("External agent runtime", {
  "agentbundle-deepagents-docker": 1, "agentbundle-jiuwenswarm-docker": 1, claudecode: 4, "cli-attachments": 8,
  codebuddy: 2, codex: 2, "jiuwenswarm-multimodal": 1, "multimodal-runners": 2, "native-code": 22,
  "real-harness-task-retry": 3, trae: 2, zcode: 2,
});

if (process.env.EVALUATOR_APT_TESTS !== "1" && !process.env.CI) defer("Local apt opt-in", { "apt-download": 3 });

const mode = process.argv[2];

const dir = ".scratch/functional";
mkdirSync(dir, { recursive: true });
if (mode === "all" || mode === "unit" || mode === "coverage") {
  for (const kind of ["plugins", "playbooks"]) {
    const check = spawnSync(process.execPath, ["tests/ci/validate.mjs", kind], { stdio: "inherit" });
    assert.equal(check.status, 0, "Invalid " + kind);
  }
}
const selected = mode === "all" || mode === "coverage" ? Object.keys(groups) : [mode];
for (const group of selected) {
  const files = group === "inference" ? [nightly] : groups[group];
  assert.ok(files?.length, "Unknown or empty group " + group);
  if (group === "scenario" || group === "inference") assert.ok(process.env.AGENTX_TEST_PYTHON, "Set AGENTX_TEST_PYTHON to the prepared AgentX interpreter");
  const output = `${dir}/${group}.json`;
  const kernel = resolve(dir, "kernel.json");
  rmSync(output, { force: true });
  if (group === "unit") rmSync(kernel, { force: true });
  const started = Date.now();
  const result = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", ...files,
    "--allowOnly=false", "--reporter=default", "--reporter=json", "--outputFile.json=" + output,
    ...(mode === "coverage" || process.env.COLLECT_COVERAGE === "1" ? ["--coverage", "--coverage.reporter=json", "--coverage.include=src/**/*.{ts,mjs}", "--coverage.reportsDirectory=coverage/" + group] : [])],
  { stdio: "inherit", env: { ...process.env, KERNEL_TEST_REPORT: kernel } });
  if (result.error) throw result.error;
  const { testResults } = JSON.parse(readFileSync(output, "utf8"));
  const report = { group, started, prepared: Number(process.env.PREPARED_SECONDS ?? 0), seconds: Math.ceil((Date.now() - started) / 1000), files: [], failures: [] };
  for (const suite of testResults) {
    const file = relative(".", suite.name).replaceAll("\\", "/");
    const tests = suite.assertionResults;
    const skipped = tests.filter(item => item.status === "skipped").length;
    const passed = tests.filter(item => item.status === "passed").length;
    const rule = exceptions.get(file);
    const unexpected = tests.length === 0 || (process.platform === "linux" && skipped > (rule?.limit ?? 0));
    if (unexpected) report.failures.push("Unexpected skip or empty suite " + file);
    for (const item of tests) {
      if (item.status === "passed" || item.status === "skipped") continue;
      const message = item.failureMessages?.[0]?.split("\n")[0] ?? item.status;
      report.failures.push(redactDiagnostic([file, item.title, message].join(" ")).slice(0, 500));
    }
    report.files.push({ file, passed, skipped, failed: tests.length - skipped - passed,
      reason: rule?.reason, ms: suite.endTime - suite.startTime });
  }
  if (group === "unit" && existsSync(kernel)) report.kernel = JSON.parse(readFileSync(kernel, "utf8"));
  writeFileSync(`${dir}/${group}-summary.json`, JSON.stringify(report));
  assert.deepEqual(report.files.map(entry => entry.file).sort(), [...files].sort(), "Vitest discovery mismatch");
  assert.deepEqual(report.failures, []);
  if (group === "unit") assert.ok(report.kernel, "Missing Python result");
  assert.ok(report.files.some(entry => entry.passed), "No completed tests");
  assert.equal(result.status, 0);
}
if (mode === "coverage") await import("./coverage.mjs");
