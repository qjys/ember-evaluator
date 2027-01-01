<h1 align="center">
  <img src="imgs/arsi-evaluator-logo.png" alt="ARSI-Evaluator" width="520">
</h1>

<h3 align="center">Many ways to evaluate. One framework to bring them together.</h3>

<p align="center">
  A plugin-based framework for evaluating agent harnesses, inference engines, and kernels, with more areas to come.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-24.x-339933?logo=nodedotjs&amp;logoColor=white" alt="Node.js 24.x">
  <img src="https://img.shields.io/badge/pnpm-11.22.0-F69220?logo=pnpm&amp;logoColor=white" alt="pnpm 11.22.0">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue" alt="License: Apache-2.0"></a>
</p>

<p align="center">
  English | <a href="./README.zh-CN.md">中文</a>
</p>

<p align="center">
  <a href="docs/users/quick-start.md">Quick Start</a> ·
  <a href="docs/users/README.md">Documentation</a> ·
  <a href="playbook/README.md">Playbooks</a> ·
  <a href="docs/development/plugins.en.md">Plugins</a> ·
  <a href="CONTRIBUTING.md">Contributing (中文)</a>
</p>

**ARSI-Evaluator** runs evaluations from YAML, saves evidence for each attempt, and produces reports you can read offline.
Depending on the workload, it can run locally, in Docker, or on Ray.

## 🚀 Quick Start

| Goal | Prerequisites | Start here |
| --- | --- | --- |
| Check that an example resolves | Git, Node.js and pnpm, no model key | [Install the CLI](docs/users/installation.md) → [Inspect offline](docs/users/quick-start.md#2-inspect-the-example-offline) |
| Score two math answers | A tool-capable model API and permission to run tools locally | [Run GSM8K and check the scores](docs/users/quick-start.md) |
| Evaluate an agent in a terminal | Docker, a model service and task images | [Terminal-Bench](docs/users/quick-start/terminalbench.md) |
| Measure throughput and latency | A running inference service and matching tokenizer | [AgentX](docs/users/quick-start/agentx.md) |
| Check and time an existing kernel | A candidate manifest, Python and an NPU | [Kernel evaluation](docs/users/benchmarks/kernel-npu.md) |

Already have YAML? [Inspect the configuration](docs/users/usage.md#inspect-configuration).
Already have a run directory? [Read results](docs/users/reference/results.md) or [resume](docs/users/usage.md#resume-and-rebuild-reports).

## 📦 Installation

<a id="install-with-a-coding-agent"></a>
<a id="manual-installation"></a>
<a id="1-set-up-your-environment"></a>
<a id="2-install-the-cli"></a>
<a id="3-install-the-agent-skill-optional"></a>

The [installation guide](docs/users/installation.md) covers local setup, a management container and optional agent skills.
You can also [ask a coding agent to install and verify the CLI](docs/users/installation.md#install-with-a-coding-agent).

## Contributing

Follow the [architecture](docs/development/architecture.en.md) or [add a component](docs/development/README.en.md).
The [source and test map](ARCHITECTURE.md), [agent instructions](AGENTS.md) and [PR guide](CONTRIBUTING.md) are in Chinese.

## ℹ️ Introduction

A run can evaluate several units, such as questions, load levels, or kernels.
The framework records each attempt and uses the selected protocol to compute scores or performance metrics.

![ARSI-Evaluator architecture and evaluation workflow](imgs/01-flowchart-evaluation-architecture.png)

*ARSI-Evaluator architecture overview. For design details, see [Source architecture and execution flow](docs/development/architecture.en.md).*

## ⚙️ Features

- **Evaluation scenarios**: Evaluate agent harnesses, inference engines, and kernels using supported benchmarks or custom tasks. [Benchmark list](docs/users/README.md#supported-benchmarks)
- **Agent integrations**: Use the built-in SimpleAgent or connect agent harnesses such as DSH, Dify, Pi, and DeepAgents. [Agent integrations](docs/users/solvers.md)
- **Execution modes**: Run locally, in Docker, or across Ray nodes, with configurable concurrency, environment warmup, and network settings. [Execution modes](docs/users/usage.md#local-docker-and-ray)
- **Reliable evaluation runs**: Save execution evidence, diagnose failures, resume interrupted runs, and retry tasks that failed due to network errors. [Resume and recovery](docs/users/usage.md#resume-and-rebuild-reports) · [Network retries](docs/users/network-retry.md)
- **Metrics and trajectory analysis**: Calculate evaluation metrics, generate reports offline, and inspect execution trajectories and feedback with Tracer. [Results and reports](docs/users/usage.md#read-results)
- **Plugins and SDK**: Add custom evaluation components or integrate evaluations using the Node.js SDK. [Plugin development](docs/development/README.en.md#add-your-first-component) · [SDK integration](docs/users/sdk.md)

## 🧪 Supported Benchmarks

ARSI-Evaluator covers three types of evaluation. See the [benchmark list](docs/users/README.md#supported-benchmarks) for the full list and run requirements.

| Evaluation area | Representative benchmarks | What it evaluates |
| --- | --- | --- |
| Model and agent capabilities | GSM8K, MMLU, SWE-bench, Terminal-Bench, WorkBuddy, OfficeQA, and others | Evaluate question answering, coding, terminal, office, and web tasks. Custom Harbor tasks are also supported. |
| Inference engine performance | AgentX, AISBench, [SGLang-GR recommendation](docs/users/benchmarks/recommendation.md) | Replay agent request traces and load-test model services to measure throughput, latency, and prefix cache metrics. [AgentX guide](docs/users/benchmarks/agentx.md) · [AISBench guide (Chinese)](plugins/aisbench/README.md) |
| Kernel performance | kernel | Verify kernel correctness and measure execution time and speedup. [Kernel evaluation guide](docs/users/benchmarks/kernel-npu.md) |

## 🔥 Warmup Before Evaluation (Optional)

Before a Docker run, you can [prepare images and dependencies](docs/users/usage.md#warm-images-without-evaluation).
Check the [ModelScope repository](https://www.modelscope.cn/datasets/evolving-foundry/ember-evaluator) for the required images before [changing download sources](docs/users/image-downloads.md).

## 🛰️ Tracer for Trajectory and Feedback Analysis

Tracer lets you inspect agent trajectories, performance metrics, and optimization feedback. It shows model calls, tool events, and their timing, and provides rule-based diagnostics and optional LLM analysis. Add `--tracer` to enable it for an evaluation.

```bash
arsi-evaluator run playbook/gsm8k/gsm8k-quick-start.yaml --tracer
```

Tracer starts the local Collector on demand. On the machine running the Collector, open `http://127.0.0.1:8787` in your browser to view trajectories and feedback.

![Tracer waterfall showing the timing of model calls and tool events](imgs/tracer-trajectory.png)

*Tracer trajectory analysis view. See the [Tracer guide](docs/users/tracer.md) for configuration and troubleshooting.*

## 📖 Guides

- **Configure experiments**: [Configuration guide](docs/users/config.md) · [Solvers and model services](docs/users/solvers.md)
- **Choose an evaluation scenario**: [Benchmark guides](docs/users/benchmarks/README.md) · [AgentX performance evaluation](docs/users/benchmarks/agentx.md) · [Playbook examples](playbook/README.md)
- **Run and manage evaluations**: [Daily operations](docs/users/usage.md) · [Concurrency and environment preparation](docs/users/concurrency.md) · [Image cleanup](docs/users/usage.md#delete-evaluation-images)
- **Extend and integrate**: [Plugin development and loading](docs/development/plugins.en.md) · [SDK integration](docs/users/sdk.md)
- **Troubleshoot and recover**: [FAQ](docs/users/faq/README.md) · [Error code reference](docs/users/reference/errors.md) · [Retrying network failures](docs/users/network-retry.md)

## 📊 Evaluation Results

### OfficeQA Pro V2

<table width="100%">
  <thead>
    <tr>
      <th scope="col" width="50%">Different models with their own agents</th>
      <th scope="col" width="50%">Same model with different solvers</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center" valign="middle">
        <a href="docs/experiment/officeqa-pro-v2/accuracy-by-model.png">
          <img src="docs/experiment/officeqa-pro-v2/accuracy-by-model.png" alt="OfficeQA Pro V2 model accuracy. deepseek-v4.1-flash-1017 64.44%, hy4-flash 56.67%, MiniMax-M3.1-Flash 53.33%, qwen3.8-flash 51.11%, glm-5.3-flash 47.78%" width="100%">
        </a>
      </td>
      <td align="center" valign="middle">
        <a href="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/accuracy.en.png">
          <img src="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/accuracy.en.png" alt="OfficeQA Pro V2 accuracy across eleven solvers, ranging from 53.33% to 64.44%" width="100%">
        </a>
      </td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="col" width="50%">Reported token usage</th>
      <th scope="col" width="50%">Solve time</th>
    </tr>
    <tr>
      <td align="center" valign="middle">
        <a href="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/token-usage.en.png">
          <img src="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/token-usage.en.png" alt="Median and 90th percentile of reported tokens per question for 11 solvers, with reporting coverage" width="100%">
        </a>
      </td>
      <td align="center" valign="middle">
        <a href="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/solve-time.en.png">
          <img src="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/solve-time.en.png" alt="Median and 90th percentile solve times for 11 solvers, with the number of questions included" width="100%">
        </a>
      </td>
    </tr>
  </tbody>
</table>

See the [experiment archive](docs/experiment/README.md#officeqa-pro-v2) for full scores, run settings, and original run reports, and the [MiniMax Code per-question snapshot](docs/experiment/officeqa-pro-v2/minimax-m3.1-flash/minimax-code-snapshot.json) to reproduce its accuracy and percentiles.

## 🔗 Related Projects

- [RSI](https://github.com/ARSI-LAB/ARSI) is a plugin-based recursive self-improvement (RSI) framework for agents and AI infrastructure. It uses feedback from ARSI-Evaluator to generate and refine candidate solutions across iterations.

## 🙏 Acknowledgments

Thanks to the maintainers and contributors of [Cordis](https://github.com/cordiverse/cordis) and [Harbor](https://github.com/harbor-framework/harbor). ARSI-Evaluator uses Cordis to manage plugins and their lifecycles and supports running and verifying evaluation tasks using the Harbor protocol.
