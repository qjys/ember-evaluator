<h1 align="center">
  <img src="imgs/arsi-evaluator-logo.png" alt="ARSI-Evaluator" width="520">
</h1>

<h3 align="center">多种评测方法，一个框架统一承载。</h3>

<p align="center">
  插件化评测框架，覆盖 Agent Harness、推理引擎和算子，并将扩展到更多评测领域。
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-24.x-339933?logo=nodedotjs&amp;logoColor=white" alt="Node.js 24.x">
  <img src="https://img.shields.io/badge/pnpm-11.22.0-F69220?logo=pnpm&amp;logoColor=white" alt="pnpm 11.22.0">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue" alt="License: Apache-2.0"></a>
</p>

<p align="center">
  <a href="./README.md">English</a> | 中文
</p>

<p align="center">
  <a href="docs/users/quick-start.zh-CN.md">快速开始</a> ·
  <a href="docs/users/README.zh-CN.md">使用文档</a> ·
  <a href="playbook/README.md">实验配置</a> ·
  <a href="docs/development/plugins.md">插件开发</a> ·
  <a href="CONTRIBUTING.md">参与开发</a>
</p>

**ARSI-Evaluator** 用一份 YAML 配置评测任务，保存每次尝试的证据，并生成可离线查看的报告。
可以在本机、Docker 或 Ray 上执行，具体环境取决于评测对象。

## 🚀 快速入门

| 我想做什么 | 需要准备 | 从这里开始 |
| --- | --- | --- |
| 第一次使用，先确认配置能解析 | Git、Node.js、pnpm，无需模型密钥 | [安装 CLI](docs/users/installation.zh-CN.md) → [离线检查](docs/users/quick-start.zh-CN.md#2-离线检查示例) |
| 看模型能否答对两道数学题 | 支持工具调用的模型 API，本机允许执行工具 | [运行 GSM8K 并核对判分](docs/users/quick-start.zh-CN.md) |
| 测 Agent 在终端里的表现 | Docker、模型服务、任务镜像 | [Terminal-Bench](docs/users/quick-start/terminalbench.zh-CN.md) |
| 测推理服务的吞吐和延迟 | 已启动的推理服务、匹配的 tokenizer | [AgentX](docs/users/quick-start/agentx.zh-CN.md) |
| 验证已有算子并测量耗时 | 候选清单、Python、NPU | [算子评测](docs/users/benchmarks/kernel-npu.zh-CN.md) |

已有 YAML 时，先用 [`inspect` 检查配置](docs/users/usage.zh-CN.md#查看实际配置)。
已有运行目录时，直接[查看结果](docs/users/reference/results.zh-CN.md)或[续跑](docs/users/usage.zh-CN.md#续跑与重建报告)。

## 📦 安装部署

<a id="通过编程-agent-安装"></a>
<a id="手动安装"></a>
<a id="1-准备环境"></a>
<a id="2-安装-cli"></a>
<a id="3-安装-agent-skill可选"></a>

[安装指南](docs/users/installation.zh-CN.md)包括本地安装、管理容器和可选的 Agent Skill。
也可以让编程 Agent [按说明安装并验证](docs/users/installation.zh-CN.md#通过编程-agent-安装)。

## 参与开发

从[源码与测试地图](ARCHITECTURE.md)定位代码，按[开发入口](AGENTS.md)选择专项规范。
新增组件见[开发指南](docs/development/README.md)，提交和评审见[贡献指南](CONTRIBUTING.md)。

## ℹ️ 简介

一次运行可以包含多个评测对象，例如一道题、一档并发或一个算子。
框架为每个对象保存尝试记录，按所选协议计算得分或性能指标。

![ARSI-Evaluator 评测架构与执行流程](imgs/01-flowchart-evaluation-architecture.png)

*ARSI-Evaluator 整体架构概览，详细设计参见 [源码架构与执行流程](docs/development/architecture.md)。*

## ⚙️ 功能介绍

- **多场景评测**：支持 Agent Harness、推理引擎和算子评测，兼容多种 Benchmark 与自定义任务。 [Benchmark 列表](docs/users/README.zh-CN.md#现在能测哪些-benchmark)
- **多种 Agent 接入**：支持内置 SimpleAgent，并可直接接入 DSH、Dify、Pi、DeepAgents 等 Agent Harness。 [Agent 接入](docs/users/solvers.zh-CN.md)
- **灵活的执行方式**：支持本地、Docker 和 Ray 分布式执行，提供并发控制、环境预热及网络配置。 [执行模式](docs/users/usage.zh-CN.md#本地docker-与-ray)
- **可靠的评测流程**：支持执行证据留存、故障诊断、中断续跑及网络失败补测。 [续跑与恢复](docs/users/usage.zh-CN.md#续跑与重建报告) · [网络补测](docs/users/network-retry.zh-CN.md)
- **指标与轨迹分析**：支持评测指标统计、离线报告生成，以及通过 Tracer 查看执行轨迹与反馈。 [结果与报告](docs/users/usage.zh-CN.md#如何读结果)
- **插件与 SDK 扩展**：支持自定义评测组件，并提供 Node.js SDK 集成评测能力。 [插件开发](docs/development/README.md#第一次新增组件) · [SDK 集成](docs/users/sdk.zh-CN.md)

## 🧪 支持的 Benchmark

ARSI-Evaluator 覆盖以下三类评测场景，完整支持列表及运行条件参见 [Benchmark 列表](docs/users/README.zh-CN.md#现在能测哪些-benchmark)。

| 评测方向 | 代表性 Benchmark | 评测内容 |
| --- | --- | --- |
| 模型与 Agent 能力评测 | GSM8K、MMLU、SWE-bench、Terminal-Bench、WorkBuddy、OfficeQA 等 | 覆盖问答、编程、终端、办公及网页等任务，支持自定义 Harbor 任务。 |
| 推理引擎性能评测 | AgentX、AISBench、[SGLang-GR 推荐](docs/users/benchmarks/recommendation.zh-CN.md) | 支持 Agent 请求轨迹回放与模型服务压测，测量吞吐量、延迟及 Prefix Cache 等性能指标。 [AgentX 指南](docs/users/benchmarks/agentx.zh-CN.md) · [AISBench 指南](plugins/aisbench/README.md) |
| 算子性能评测 | kernel | 验证算子正确性，测量执行耗时与加速比。 [算子评测指南](docs/users/benchmarks/kernel-npu.zh-CN.md) |

## 🔥 评测前预热（可选）

运行 Docker 任务前，可以[提前准备镜像和依赖](docs/users/usage.zh-CN.md#只预热镜像不开始测评)。
需要切换[镜像来源](docs/users/image-downloads.zh-CN.md#从-modelscope-下载任务镜像)时，先确认所需镜像是否在 [ModelScope 仓库](https://www.modelscope.cn/datasets/evolving-foundry/ember-evaluator)发布。

## 🛰️ Tracer：轨迹与反馈分析

Tracer 支持查看 Agent 执行轨迹、性能指标和优化反馈，展示模型调用、工具事件及其耗时，并提供规则诊断与可选的 LLM 分析。运行评测时添加 `--tracer` 即可启用。

```bash
arsi-evaluator run playbook/gsm8k/gsm8k-quick-start.yaml --tracer
```

Tracer 会按需启动本地 Collector。在运行 Collector 的机器上，通过浏览器访问 `http://127.0.0.1:8787`，即可查看轨迹与反馈。

![Tracer 轨迹瀑布图，展示模型调用和工具事件的耗时](imgs/tracer-trajectory.png)

*Tracer 轨迹分析界面，详细配置及问题排查参见 [Tracer 使用指南](docs/users/tracer.zh-CN.md)。*

## 📖 使用指南

- **配置实验**：[配置指南](docs/users/config.zh-CN.md) · [Solver 与模型服务](docs/users/solvers.zh-CN.md)
- **选择评测场景**：[Benchmark 指南](docs/users/benchmarks/README.zh-CN.md) · [AgentX 性能评测](docs/users/benchmarks/agentx.zh-CN.md) · [Playbook 示例](playbook/README.md)
- **运行与管理评测**：[日常操作](docs/users/usage.zh-CN.md) · [并发与环境准备](docs/users/concurrency.zh-CN.md) · [镜像清理](docs/users/usage.zh-CN.md#删除评测镜像)
- **插件扩展与集成**：[插件开发与加载](docs/development/plugins.md) · [SDK 集成](docs/users/sdk.zh-CN.md)
- **故障排查与恢复**：[常见问题](docs/users/faq/README.zh-CN.md) · [错误码参考](docs/users/reference/errors.zh-CN.md) · [网络故障补测](docs/users/network-retry.zh-CN.md)

## 📊 评测结果

### OfficeQA Pro V2

<table width="100%">
  <thead>
    <tr>
      <th scope="col" width="50%">不同模型搭配自家 Agent</th>
      <th scope="col" width="50%">同一模型搭配不同 Solver</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center" valign="middle">
        <a href="docs/experiment/officeqa-pro-v2/accuracy-by-model.png">
          <img src="docs/experiment/officeqa-pro-v2/accuracy-by-model.png" alt="OfficeQA Pro V2 模型准确率。deepseek-v4.1-flash-1017 64.44%，hy4-flash 56.67%，MiniMax-M3.1-Flash 53.33%，qwen3.8-flash 51.11%，glm-5.3-flash 47.78%" width="100%">
        </a>
      </td>
      <td align="center" valign="middle">
        <a href="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/accuracy.png">
          <img src="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/accuracy.png" alt="十一种 Solver 在 OfficeQA Pro V2 上的准确率，范围为 53.33% 至 64.44%" width="100%">
        </a>
      </td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="col" width="50%">上报 Token 用量</th>
      <th scope="col" width="50%">求解耗时</th>
    </tr>
    <tr>
      <td align="center" valign="middle">
        <a href="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/token-usage.png">
          <img src="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/token-usage.png" alt="11 种 Solver 每题上报 Token 用量的中位数、P90 和上报题数" width="100%">
        </a>
      </td>
      <td align="center" valign="middle">
        <a href="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/solve-time.png">
          <img src="docs/experiment/officeqa-pro-v2/deepseek-v4.1-flash-1017/solve-time.png" alt="11 种 Solver 每题求解耗时的中位数、P90 和样本数" width="100%">
        </a>
      </td>
    </tr>
  </tbody>
</table>

完整成绩、运行条件和原始报告见[实验归档](docs/experiment/README.md#officeqa-pro-v2)，MiniMax Code 的准确率和分位数可用[逐题快照](docs/experiment/officeqa-pro-v2/minimax-m3.1-flash/minimax-code-snapshot.json)复算。

## 🔗 相关项目

- [RSI](https://github.com/ARSI-LAB/ARSI)：面向 Agent 和 AI 基础设施的插件化递归自我改进（RSI）框架。以 ARSI-Evaluator 的评测结果为反馈，持续生成和优化候选方案，实现迭代式自我改进。

## 🙏 致谢

感谢 [Cordis](https://github.com/cordiverse/cordis) 和 [Harbor](https://github.com/harbor-framework/harbor) 的维护者与贡献者。ARSI-Evaluator 使用 Cordis 管理插件及其生命周期，并支持遵循 Harbor 协议执行和验证评测任务。
