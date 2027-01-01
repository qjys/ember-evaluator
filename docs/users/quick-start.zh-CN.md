# 用 GSM8K 跑两道题并核对判分

> [English](./quick-start.md) | 中文

**只想检查安装**，完成前两步即可。无需真实模型、密钥、Docker 或 Ray。
**需要真实报告**，继续完成第 3 至 5 步。运行时会下载所需数据、调用模型，可能产生费用。
示例允许 SimpleAgent 在本机执行工具，请在允许执行的环境中运行。

## 1. 安装并确认入口

按[安装指南](installation.zh-CN.md#直接安装)安装 CLI，在同一版本的仓库根目录执行后续命令。
确认 `arsi-evaluator --help` 列出了 `inspect` 和 `run`。
直接使用[现成的 GSM8K 配置](../../playbook/gsm8k/gsm8k-quick-start.yaml)，无需生成或覆盖文件。

## 2. 离线检查示例

打开一个临时终端，按所用 Shell 选择一组命令。
以下占位值只用于本地解析。已有真实配置时可以直接执行最后一行。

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

核对输出中的 `gsm8k`、`simpleagent`、`local`、`maxUnits: 2` 和 `concurrency: 1`。
若出现 `CONFIG_INVALID` 和 `missing environment variable`，检查当前终端中缺少的变量名。
`inspect` 成功只说明配置可以解析。关闭临时终端，避免把占位地址用于正式运行。

## 3. 设置模型变量

在仓库根目录打开新终端。使用支持 OpenAI Chat Completions 和工具调用的模型服务。`MODEL_NAME` 填服务实际接受的模型 ID，`MODEL_ENDPOINT` 填服务 base URL，例如以 `/v1` 结尾的地址，不要在这里填写网页聊天地址。

Linux、WSL 或 macOS 的 Bash：

```bash
export MODEL_NAME="your-model-id"
export MODEL_ENDPOINT="https://your-model-service.example/v1"
read -rsp '模型 API key: ' MODEL_API_KEY
printf '\n'
export MODEL_API_KEY
```

Windows PowerShell

```powershell
$env:MODEL_NAME = "your-model-id"
$env:MODEL_ENDPOINT = "https://your-model-service.example/v1"
$modelKey = Read-Host "模型 API key" -AsSecureString
$env:MODEL_API_KEY = [System.Net.NetworkCredential]::new("", $modelKey).Password
```

把示例模型名和地址换成自己的值，API key 在交互提示中输入。YAML 中保留 `${MODEL_API_KEY}`，不要替换成真实密钥。环境变量只作用于当前终端及其子进程；在 WSL 运行时要在 WSL 中设置。

未设置 `maxTokens` 时，显式 Chat Completions 服务的 SimpleAgent 不发送客户端回复上限，由服务端决定。服务仍可能因自身输出或上下文限制截断，详见[模型配置](solvers.zh-CN.md#模型服务与独立裁判)。

## 4. 先检查，再运行

```bash
arsi-evaluator doctor playbook/gsm8k/gsm8k-quick-start.yaml
```

`doctor` 可能联网探测或临时下载，不发题，也不验证真实模型能否作答。
看到 `not-checked` 时仍需核实对应条件。遇到失败先看[网络排查](faq/network.zh-CN.md)和[错误码](reference/errors.zh-CN.md)。

确认使用真实服务且允许调用后，再执行下面的命令。

```bash
arsi-evaluator run playbook/gsm8k/gsm8k-quick-start.yaml
```

## 5. 打开报告

以 CLI 打印的运行目录为准。此示例默认写入 `results/gsm8k/gsm8k-quick-start/<RUN_ID>/`。
首次下载数据和准备环境需要时间，示例的 `timeoutSeconds: 300` 是每题预算。

| 在哪里看 | 核对什么 |
| --- | --- |
| `report.md` | 是否有两题获得有效判分。即使两题都答错，评测流程也可以正常完成 |
| `manifest.json` | 从 `units` 确认选中的两题，记录 `runId` |
| `results.jsonl` → 每次尝试的 `result.json` | `assessment.status` 为 `valid` 表示判分有效，`assessment.passed` 为 `true` 表示答对 |

不足两题有效时，从[结果指南](reference/results.zh-CN.md)定位失败尝试和证据。
需要重建报告时保留完整目录，执行 [`report`](usage.zh-CN.md#续跑与重建报告)，无需再次调用模型。

## 6. 中断后怎么办

保留原配置和模型变量，把 `RUN_ID` 换成 `manifest.json` 里的 `runId`。
续跑可能再次调用模型。

```bash
arsi-evaluator run playbook/gsm8k/gsm8k-quick-start.yaml --resume RUN_ID
```

已有效判分的题会跳过。更换模型、题目或并发时请[新建运行](usage.zh-CN.md#续跑与重建报告)。

## 下一步

- [日常操作](usage.zh-CN.md)：抽题、并发、超时、结果文件、错误和 CLI 命令。
- [选择 Solver 和模型服务](solvers.zh-CN.md)：DSH、独立 Judge、Dify 和 AgentX。
- [Terminal-Bench 4.0 入门](quick-start/terminalbench.zh-CN.md)：用现有 YAML 运行 Docker 终端任务；更多 Office、Code、Web、Security、DeepSWE 场景见 [Harbor 指南](benchmarks/harbor.zh-CN.md)。
- [AgentX 性能入门](quick-start/agentx.zh-CN.md)：配置长上下文模型服务、tokenizer 和指标采集，执行配置检查后开始正式测评。
- [返回用户手册](README.zh-CN.md)：查看所有功能和专项指南。
