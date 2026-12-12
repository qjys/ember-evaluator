import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { expect, test } from "vitest";

test("Python kernel suites validate candidate trees, replay, timing, precision and full calls", () => {
  // The candidate tree suite exercises POSIX symlinks and paths.
  const windows = process.platform === "win32";
  const args = windows
    ? readdirSync("tests/unit").filter(name => /^test_kernel_.*\.py$/.test(name) && name !== "test_kernel_candidate_tree.py")
      .map(name => "tests/unit/" + name)
    : ["discover", "-s", "tests/unit", "-p", "test_kernel_*.py"];
  // Profiler evidence is relative to the checkout. Windows TEMP can be on a different drive.
  const scratch = resolve(".scratch");
  mkdirSync(scratch, { recursive: true });
  const result = spawnSync(windows ? "python" : "python3", ["-B", "-m", "unittest", ...args, "-v"],
    { env: { ...process.env, TMPDIR: scratch, TEMP: scratch, TMP: scratch }, encoding: "utf8", timeout: 90000 });
  if (result.error) throw result.error;
  const log = result.stderr + result.stdout;
  expect(result.status, log).toBe(0);
  const count = Number(log.match(/Ran (\d+) tests?/)?.[1]);
  expect(count).toBeGreaterThan(0);
  const skips = log.split("\n").filter(line => line.includes(" ... skipped "));
  if (process.env.EVALUATOR_CI_TORCH) expect(skips).toEqual([]);
  for (const line of skips) {
    expect(line).toMatch(/^test_clone_preserves_repeated_inputs_overlapping_views_and_per_call_isolation .*PyTorch required for storage semantics/);
  }
  if (process.env.KERNEL_TEST_REPORT) {
    writeFileSync(process.env.KERNEL_TEST_REPORT, JSON.stringify({ count, skipped: skips.length }));
  }
}, 100000);
