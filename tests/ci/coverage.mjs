import { createCoverageMap } from "@vitest/istanbul-lib-coverage";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { groups } from "./inventory.mjs";

const map = createCoverageMap({});
for (const group of Object.keys(groups)) {
  const data = JSON.parse(readFileSync("coverage/" + group + "/coverage-final.json", "utf8"));
  map.merge(data);
}
if (!map.files().length) throw Error("Empty coverage map");
const summary = map.getCoverageSummary().toJSON();
writeFileSync("coverage/summary.json", JSON.stringify(summary));
console.log("## Functional V8 coverage\n");
for (const key of ["lines", "branches", "functions"]) console.log("-", key, summary[key].pct + "%");
const gaps = [];
const hits = new Map();
for (const file of map.files()) {
  const name = (file.startsWith("/repo/") ? file.slice(6) : relative(".", file)).replaceAll("\\", "/");
  const coverage = map.fileCoverageFor(file);
  hits.set(name, coverage.getLineCoverage());
  const branches = coverage.toSummary().branches;
  const missing = branches.total - branches.covered;
  if (missing) gaps.push({ name, missing });
}
if (process.env.BASE_COMMIT) {
  const diff = execFileSync("git", ["diff", "--unified=0", process.env.BASE_COMMIT, "HEAD", "--", "src"],
    { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  let file;
  let changed = 0;
  let covered = 0;
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ b/")) file = hits.get(line.slice(6));
    const match = /^@@ .* \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (!match || !file) continue;
    const first = Number(match[1]);
    for (let n = first; n < first + Number(match[2] ?? 1); n++) {
      if (file[n] === undefined) continue;
      changed++;
      if (file[n] > 0) covered++;
    }
  }
  console.log("- Changed executable lines", covered, "/", changed);
}
console.log("\n### Most uncovered branches\n");
for (const gap of gaps.sort((a, b) => b.missing - a.missing).slice(0, 12)) console.log("-", gap.name, gap.missing);
