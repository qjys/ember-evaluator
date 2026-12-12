import assert from "node:assert/strict";
import { existsSync, globSync } from "node:fs";

// These suites have their own setup and mandatory checks. Mixed suites stay in the PR run.
const installation = ["tests/unit/install-transaction.test.mjs", "tests/integration/checkout-build.test.ts"];
export const nightly = "tests/integration/agentx-bridge.test.ts";
const scenarios = ["kernel-operations-run", "kernel-profile-run", "recommendation"]
  .map(name => `tests/integration/${name}.test.ts`);
export const groups = { unit: [], integration: [], scenario: [] };
const discovered = globSync(["tests/{unit,integration,e2e}/**/*.test.{ts,mjs}", "plugins/*/tests/**/*.test.ts"])
  .map(path => path.replaceAll("\\", "/")).sort();
for (const file of discovered) {
  if (file.includes(".live.test.") || installation.includes(file) || file === nightly) continue;
  if (file.startsWith("plugins/")) {
    if (!existsSync(file.split("/").slice(0, 2).join("/") + "/arsi-evaluator-plugin.json") ||
        /^plugins\/(aisbench\/|[^/]+\/tests\/integration\/)/.test(file)) continue;
  }
  if (scenarios.includes(file) || file.startsWith("tests/e2e/")) groups.scenario.push(file);
  else if (file.startsWith("tests/integration/")) groups.integration.push(file);
  else groups.unit.push(file);
}
for (const file of [...installation, nightly, ...scenarios, "tests/unit/kernel-python.test.ts",
  "tests/e2e/harness.test.ts", "tests/e2e/agentx-replay.test.ts", "tests/integration/engine.test.ts"]) {
  assert.ok(discovered.includes(file), "Missing required suite " + file);
}
