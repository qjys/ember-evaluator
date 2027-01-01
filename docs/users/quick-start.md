# Running and scoring two GSM8K questions

> English | [中文](./quick-start.zh-CN.md)

**Checking installation?** Stop after step 2. You need no model, API key, Docker or Ray.
**Want a real report?** Continue through step 5. The run downloads data as needed and makes potentially billable model calls.
Use an environment where SimpleAgent has permission to run tools locally.

## 1. Install and check the CLI

[Install the CLI](installation.md#install-from-source) and work from the repository root of the same revision.
Check that `arsi-evaluator --help` lists `inspect` and `run`.
Use the [existing GSM8K playbook](../../playbook/gsm8k/gsm8k-quick-start.yaml) directly.

## 2. Inspect the example offline

Open a temporary terminal and choose one shell below.
These placeholders are for local inspection only. If you already have real settings, run just the last line.

```bash
export MODEL_NAME="docs-probe"
export MODEL_ENDPOINT="https://model.example.invalid/v1"
arsi-evaluator inspect playbook/gsm8k/gsm8k-quick-start.yaml
```

```powershell
$env:MODEL_NAME = "docs-probe"
$env:MODEL_ENDPOINT = "https://model.example.invalid/v1"
arsi-evaluator inspect playbook/gsm8k/gsm8k-quick-start.yaml
```

Look for `gsm8k`, `simpleagent`, `local`, `maxUnits: 2` and `concurrency: 1` in the output.
For `CONFIG_INVALID` with `missing environment variable`, set the named variable in the same terminal.
This checks configuration resolution only. Close the temporary terminal to discard the placeholder endpoint.

## 3. Set Model Variables

Open a fresh terminal in the repository root. Use a model service supporting OpenAI Chat Completions and tool calling. Set `MODEL_NAME` to an accepted model ID and `MODEL_ENDPOINT` to the API base URL, such as a URL ending in `/v1`. A web chat page cannot serve as an API endpoint.

Bash on Linux, WSL, or macOS:

```bash
export MODEL_NAME="your-model-id"
export MODEL_ENDPOINT="https://your-model-service.example/v1"
read -rsp 'Model API key: ' MODEL_API_KEY
printf '\n'
export MODEL_API_KEY
```

Windows PowerShell

```powershell
$env:MODEL_NAME = "your-model-id"
$env:MODEL_ENDPOINT = "https://your-model-service.example/v1"
$modelKey = Read-Host "Model API key" -AsSecureString
$env:MODEL_API_KEY = [System.Net.NetworkCredential]::new("", $modelKey).Password
```

Replace the example model and URL, then enter the key at the prompt. Keep `${MODEL_API_KEY}` in YAML rather than embedding a secret. Variables apply only to the current terminal and child processes; set them inside WSL when running there.

Without `maxTokens`, SimpleAgent using an explicit Chat Completions service sends no client output limit; the server decides. Server output or context limits may still truncate responses. See [model configuration](solvers.md#model-services-and-independent-judges).

## 4. Check, Then Run

```bash
arsi-evaluator doctor playbook/gsm8k/gsm8k-quick-start.yaml
```

`doctor` can probe the network or download temporary files. It does not send questions or establish model access.
Review any `not-checked` items. For failures, see [network troubleshooting](faq/network.md) and [error codes](reference/errors.md).

Once the endpoint is correct and you are ready to make real requests, run the following command.

```bash
arsi-evaluator run playbook/gsm8k/gsm8k-quick-start.yaml
```

## 5. Open the Report

Use the run directory printed by the CLI. The example defaults to `results/gsm8k/gsm8k-quick-start/<RUN_ID>/`.
Initial downloads and setup take time. The `timeoutSeconds: 300` budget applies to each question.

| Where to look | What to verify |
| --- | --- |
| `report.md` | Both questions received valid assessments. Both can be wrong in a successful evaluation |
| `manifest.json` | Check the two selected `units` and note the `runId` |
| `results.jsonl` → each attempt’s `result.json` | `assessment.status` of `valid` means it was graded. `assessment.passed` of `true` means the answer was correct |

If fewer than two were graded, use the [results guide](reference/results.md) to locate the failed attempt and evidence.
Keep the entire directory to [rebuild the report](usage.md#resume-and-rebuild-reports) without model requests.

## 6. Resume After Interruption

Keep the original configuration and model settings. Replace `RUN_ID` with the `runId` from `manifest.json`.
Resuming can make additional model calls.

```bash
arsi-evaluator run playbook/gsm8k/gsm8k-quick-start.yaml --resume RUN_ID
```

Valid assessments are skipped. [Start a new run](usage.md#resume-and-rebuild-reports) if you change the model, questions or concurrency.

## Next Steps

- [Daily operations](usage.md): task selection, concurrency, timeouts, result files, errors, and CLI commands.
- [Solvers and model services](solvers.md): DSH, independent judges, Dify, and AgentX.
- [Terminal-Bench 4.0](quick-start/terminalbench.md): run Docker terminal tasks with existing YAML. See [Harbor](benchmarks/harbor.md) for Office, Code, Web, Security, and DeepSWE.
- [AgentX performance](quick-start/agentx.md): configure long-context services, tokenizer, and collection, then check configuration and run a formal measurement.
- [User guide](README.md): all capabilities and dedicated guides.
