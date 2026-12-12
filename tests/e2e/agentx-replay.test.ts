import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { expect, test } from "vitest";
import { startLocalProcess } from "../../src/infrastructure/process/local.js";
import { normalizeAgentXExport, parseWorkload } from "../../src/plugins/benchmarks/inference-engine/agentx/evidence/summary.js";

const python = process.env.AGENTX_TEST_PYTHON;

test.skipIf(!python)("full replay covers the first selected traces and their child requests exactly once", async () => {
  await mkdir(".scratch", { recursive: true });
  const root = await mkdtemp(resolve(".scratch/agentx-full-replay-"));
  const handle = await startLocalProcess({ executable: python ?? "python", args: [resolve("tests/fixtures/agentx/check-bridge.py"),
    root, resolve("src/runtimes/agentx/assets/runner.py"), "--full-replay"], cwd: resolve("."),
    env: { PYTHONDONTWRITEBYTECODE: "1", PYTHONUNBUFFERED: "1", PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" }, input: null }, AbortSignal.timeout(120000));
  const collect = async (stream: AsyncIterable<Uint8Array>) => {
    const chunks: Buffer[] = []; for await (const bytes of stream) chunks.push(Buffer.from(bytes));
    return Buffer.concat(chunks).toString("utf8");
  };
  let passed = false;
  try {
    const [stdout, stderr, exit] = await Promise.all([collect(handle.stdout), collect(handle.stderr), handle.done]);
    expect(exit.code, stderr).toBe(0);
    const value = JSON.parse(stdout);
    const summary = normalizeAgentXExport(value.raw, parseWorkload(value.workload), { source: "local:fixture", revision: "local", digest: "b".repeat(64) }, value.replayCoverage);
    expect(summary.replayCoverage).toMatchObject({ selectedTraces: 3, completedTraces: 3, expectedRequests: 21, observedRequests: 21, complete: true });
    expect(summary.profiling.requests?.mean).toBe(21);
    expect(summary.workload.durationSeconds).toBe(1800);
    expect(summary.upstreamInvalidReasons).not.toContain("insufficient_profile_metric_coverage");
    expect(summary.comparable).toBe(false);
    passed = true;
  } finally {
    await handle.stop(500);
    if (passed) await rm(root, { recursive: true, force: true });
  }
}, 130000);

test.skipIf(!python).each([false, true])("real AgentX loads the locked corpus and starts smoke lanes together (concurrency check=%s)", async concurrency => {
  await mkdir(".scratch", { recursive: true });
  const root = await mkdtemp(resolve(".scratch/agentx-real-"));
  const handle = await startLocalProcess({ executable: python ?? "python",
    args: [resolve("tests/fixtures/agentx/check-bridge.py"), root, resolve("src/runtimes/agentx/assets/runner.py"), ...(concurrency ? ["--smoke-concurrency"] : [])],
    cwd: resolve("."), env: { PYTHONDONTWRITEBYTECODE: "1", PYTHONUNBUFFERED: "1", PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" }, input: null }, AbortSignal.timeout(120000));
  const collect = async (stream: AsyncIterable<Uint8Array>) => {
    const chunks: Buffer[] = []; for await (const bytes of stream) chunks.push(Buffer.from(bytes));
    return Buffer.concat(chunks).toString("utf8");
  };
  let passed = false;
  try {
    const [stdout, stderr, exit] = await Promise.all([collect(handle.stdout), collect(handle.stderr), handle.done]);
    expect(exit.code, stderr).toBe(0);
    const value = JSON.parse(stdout);
    expect(value.requests).toBeGreaterThan(0);
    const summary = normalizeAgentXExport(value.raw, parseWorkload(value.workload), { source: "local:fixture", revision: "local", digest: "b".repeat(64) });
    expect(summary.profiling.requests?.mean).toBeGreaterThan(0);
    if (concurrency) expect(summary.profiling.requests?.mean).toBeGreaterThanOrEqual(4);
    expect(summary.comparable).toBe(false);
    passed = true;
  } finally {
    await handle.stop(500);
    if (passed) await rm(root, { recursive: true, force: true });
  }
}, 130000);
