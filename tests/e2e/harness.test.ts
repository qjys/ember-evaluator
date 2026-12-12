import { execFile, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { expect, test } from "vitest";
import { stringify } from "yaml";

const cli = resolve("dist/cli.js");
const execute = promisify(execFile);

test("built CLI scores local questions, isolates answers and rebuilds the saved report offline", async () => {
  const root = await mkdtemp(join(tmpdir(), "arsi arithmetic "));
  const state = join(root, "requests.jsonl");
  const service = spawn(process.execPath, [resolve("tests/fixtures/model-server.mjs"), state, "arithmetic"],
    { cwd: root, stdio: ["ignore", "pipe", "inherit"] });
  const closed = once(service, "close");
  const credential = "arithmetic-fixture-key";
  try {
    const [line] = await Promise.race([once(service.stdout, "data"), closed.then(() => { throw Error("Fixture stopped before startup"); })]);
    const { port } = JSON.parse(String(line));
    await writeFile(join(root, "experiment.yaml"), stringify({
      services: { default: { model: "fixture-model", api: "openai-completions", api_key: "${FIXTURE_KEY}", base_url: "http://127.0.0.1:" + port + "/v1" } },
      benchmark: { name: "gsm8k", config: { localPath: resolve("tests/fixtures/arithmetic") }, solver: { name: "simpleagent", service: "default" } },
      environment: "local", scheduler: { concurrency: 2 }, output: { directory: "./results" },
    }));
    await execute(process.execPath, [cli, "run", "experiment.yaml"], {
      cwd: root, env: { ...process.env, FIXTURE_KEY: credential }, timeout: 90000,
    });
    service.kill();
    await closed;
    const requests = (await readFile(state, "utf8")).trim().split("\n");
    expect(requests).toHaveLength(5);
    for (const id of [0, 1, 2, 3, 4]) expect(requests.filter(row => row.includes("fixture-q" + id))).toHaveLength(1);
    expect(requests.join("")).not.toContain("private-solution");
    const run = join(root, "results", (await readdir(join(root, "results")))[0]!);
    const metrics = JSON.parse(await readFile(join(run, "metrics.json"), "utf8"));
    expect(metrics.metrics["success-rate"]).toMatchObject({ denominator: 5, passed: 3, rate: 0.6, invalid: 0, verified: 5 });
    expect(metrics.metrics.usage).toMatchObject({ totalTokens: { total: 90, covered: 5 } });
    const files = await readdir(run, { recursive: true, withFileTypes: true });
    const scores = new Map<number, number>();
    for (const file of files) {
      if (!file.isFile()) continue;
      const contents = await readFile(join(file.parentPath, file.name), "utf8");
      expect(contents.includes(credential), file.name).toBe(false);
      if (file.name !== "result.json") continue;
      const record = JSON.parse(contents);
      const trace = await readFile(join(file.parentPath, "agent/trajectory.json"), "utf8");
      expect(JSON.parse(trace).extra.complete).toBe(true);
      const id = /^test:(\d)$/u.exec(record.key.taskId)?.[1];
      expect(id).toBeDefined();
      scores.set(Number(id), record.verdict.score);
    }
    expect(scores).toEqual(new Map([1, 1, 0, 1, 0].map((score, id) => [id, score])));
    const report = join(run, "report.md");
    const before = await readFile(report, "utf8");
    expect(before).toMatch(/60(?:\.0+)?%|0\.60?\b/);
    await rm(report);
    await execute(process.execPath, [cli, "report", run], { cwd: root, timeout: 15000 });
    expect(await readFile(report, "utf8")).toBe(before);
    expect(JSON.parse(await readFile(join(run, "metrics.json"), "utf8"))).toEqual(metrics);
  } finally {
    service.kill();
    await closed;
    await rm(root, { recursive: true, force: true });
  }
}, 120000);
