import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parse } from "yaml";
import { loadConfig } from "../../dist/application/config.js";
import { openPluginRegistry } from "../../dist/application/plugins/open-registry.js";
import { readPluginCatalog } from "../../dist/application/plugins/catalog.js";
import { loadNetworkConfig } from "../../dist/config/network.js";

const catalog = readPluginCatalog();
const manifests = readdirSync("plugins").filter(name => existsSync(join("plugins", name, "arsi-evaluator-plugin.json")));
const registry = await openPluginRegistry();
// Patch module IDs can differ from catalog IDs. Match resolved modules before loading optional plugins.
const bundled = new Set(registry.entries.map(entry => resolve("dist", entry.name)));
const optional = catalog.filter(plugin => !bundled.has(plugin.entry)).map(plugin => plugin.id);
const api = registry.ctx.evaluator;
try {
  if (process.argv[2] === "plugins") {
    assert.deepEqual(catalog.map(plugin => plugin.id).sort(), manifests.sort());
    for (const plugin of catalog) {
      assert.ok(existsSync(plugin.entry), plugin.entry);
      if (plugin.cli) assert.ok(existsSync(plugin.cli), plugin.cli);
    }
    await registry.loadPlugins(optional);
    for (const entry of registry.entries) assert.equal(registry.pluginVersions[entry.id], entry.bundledVersion);
    const entries = api.entries();
    const roles = new Set(entries.map(({ role }) => role));
    assert.deepEqual(roles, new Set(["benchmark", "solver", "environment", "verifier", "scheduler", "store", "metrics", "reporter"]));
    assert.equal(entries.length, new Set(entries.map(({ role, name }) => role + "/" + name)).size);
    await assert.rejects(registry.loadPlugins(["missing-ci-fixture"]), /not installed/);
    const patched = await openPluginRegistry(resolve("tests/fixtures/cli/plugin.patch.yaml"));
    try {
      assert.ok(patched.ctx.evaluator.has("benchmark", "cli-fixture"));
      assert.equal(api.has("benchmark", "cli-fixture"), false);
    } finally { await patched.dispose(); }
    const reopened = await openPluginRegistry();
    try {
      await reopened.loadPlugins(optional);
      assert.deepEqual(reopened.ctx.evaluator.entries(), entries);
      assert.deepEqual(reopened.pluginVersions, registry.pluginVersions);
    } finally { await reopened.dispose(); }
    console.log(entries.length, "components,", api.profiles().length, "profiles,", catalog.length, "catalog entries");
  } else if (process.argv[2] === "playbooks") {
    await checkPlaybooks();
  } else throw Error("Expected plugins or playbooks");
} finally { await registry.dispose(); }

function variable(name) {
  if (name === "DIFY_BASE_URL") return "http://127.0.0.1:9";
  if (/PROXY$|ENDPOINT$|BASE_URL$/.test(name)) return "http://127.0.0.1:9/v1";
  if (name === "AISBENCH_VERSION") return "3.1.0";
  if (name.endsWith("BUNDLE_PATH")) return resolve("tests/fixtures/agentbundle/dsh-deepswe");
  if (/_PATH$|_FILE$|_DIR$|TOKENIZER$|MANIFEST$/.test(name)) return resolve("tests/fixtures");
  return "ci-fixture";
}

async function checkPlaybooks() {
  const targets = new Set();
  const selected = new Set();
  const roots = ["playbook", ...manifests.map(id => join("plugins", id, "playbook")).filter(dir => existsSync(dir))];
  let count = 0;
  for (const dir of roots) {
    const plugin = catalog.find(item => dir === join("plugins", item.id, "playbook"));
    const files = readdirSync(dir, { recursive: true }).filter(file => /\.ya?ml$/i.test(file));
    assert.ok(files.length, "No playbooks under " + dir);
    for (const name of files) {
      const file = resolve(dir, name);
      const content = readFileSync(file, "utf8");
      const env = Object.fromEntries([...content.matchAll(/\$\{(\w+)\}/g)].map(([, key]) => [key, variable(key)]));
      env.EVALUATOR_NETWORK_CONFIG = resolve("playbook/network/official.yaml");
      try {
        const doc = parse(content);
        if (dirname(file) === resolve("playbook/network")) await loadNetworkConfig(file, env);
        else if (doc?.benchmark) {
          if (typeof doc.target === "string") selected.add(join(dirname(file), "targets.yaml") + "#" + doc.target);
          if (plugin && optional.includes(plugin.id)) {
            await loadConfig(file, { plugins: [{ id: plugin.id, config: {} }] }, { MODEL_API_KEY: "ci-fixture", ...env });
          } else await loadConfig(file, {}, { MODEL_API_KEY: "ci-fixture", ...env }, { registry });
        } else if (doc?.targets && typeof doc.targets === "object" && Object.keys(doc.targets).length) {
          for (const target of Object.keys(doc.targets)) targets.add(file + "#" + target);
        } else throw Error("Unclassified YAML");
        count++;
      } catch (error) {
        throw Error(file + ": " + error.message, { cause: error });
      }
    }
  }
  // Each referenced target is parsed by the production inference target adapter.
  assert.deepEqual(selected, targets);
  console.log(count, "YAML files validated");
}
