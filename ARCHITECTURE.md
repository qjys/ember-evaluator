# 从问题定位源码和测试

先按现象选一行，查看实现及同一行的测试。
要查完整执行顺序、组件所有权或依赖方向，读[源码架构与执行流程](docs/development/architecture.md)（[English](docs/development/architecture.en.md)）。

## 一次评测经过哪里

`run` 从 CLI 或 SDK 进入应用层。
应用层解析配置并创建组件，执行引擎安排单元和尝试，领域协议决定如何执行和解释每次尝试。
Store 保存结果，Metrics 和 Reporter 读取同一快照。
`report` 从已保存的结果重建报告，排查报告问题时先保留原运行目录。

| 问题 | 从入口追到实现 | 可以先读的回归测试 |
| --- | --- | --- |
| CLI 不识别参数，或退出码不对 | [命令定义](src/cli/commands.ts) → [分派](src/cli/main.ts) → [进程入口](src/cli.ts) | [CLI](tests/integration/cli.test.ts) |
| YAML 默认值、环境变量或 inspect 输出不对 | [应用配置](src/application/config.ts) → [配置展开](src/config/resolve.ts) → [预览](src/application/inspection.ts) | [配置命令](tests/integration/config-commands.test.ts) |
| 预热失败，或就绪数与选题不符 | [预热入口](src/application/warmup.ts) → [单元准备](src/core/preparation/materialize-task.ts) · [CLI 汇总](src/cli/main.ts) | [预热行为与输出](tests/integration/warmup.test.ts) |
| patch 找不到模块或注册名 | [读取 patch](src/config/plugin-patch.ts) → [定位模块](src/application/plugins/load-module.ts) → [打开注册表](src/application/plugins/open-registry.ts) | [模块定位](tests/integration/plugin-module-loading.test.ts) · [加载](tests/integration/plugin-loading.test.ts) |
| SDK 和 CLI 行为不同 | [包根导出](src/index.ts) → [SDK](src/application/evaluator.ts) → [运行入口](src/application/run.ts) | [SDK](tests/integration/sdk.test.ts) |
| 新题库需要不同的执行或判定方式 | [协议契约](src/core/contracts) → [领域实现](src/domains) → [协议绑定](src/core/execution/bind-protocol.ts) | [领域协议](tests/integration/domain-protocol.test.ts) |
| 单元未执行、重试或续跑不符合预期 | [引擎](src/core/execution/engine.ts) → [执行尝试](src/core/execution/attempt.ts) · [恢复资格](src/core/recovery) | [续跑](tests/integration/resume.test.ts) · [重试](tests/integration/task-retry.test.ts) |
| Docker 状态串用，或 Ray 节点失败后资源未释放 | [资源计划](src/core/resources) · [环境](src/plugins/environments) · [Ray](src/application/ray) | [私有状态](tests/integration/docker-private-state.test.ts) · [节点故障](tests/integration/ray-node-failure.test.ts) |
| Solver 版本、源码快照或回放不一致 | [运行时 SDK](src/application/solver-runtime.ts) → [Solver 操作](src/domains/harness/solvers/runtime-operations.ts) → [原生适配](src/runtimes) | [锁定与导出](tests/integration/harness-runtime-sdk.test.ts) |
| Token 被重复统计，或报告与逐题记录不一致 | [Harness](src/domains/harness) → [存储](src/plugins/stores) → [报告装配](src/application/report) | [用量](tests/integration/harness-token-accounting.test.ts) · [报告字段](tests/unit/report-fields.test.ts) |

## 如何缩小范围

例如，用户说“续跑后报告多算了一次用量”。
先用 [manifest 和结果索引](docs/users/reference/results.zh-CN.md) 找到同一个 `unitId` 的各个 `attemptId`。
如果运行累计包含了重试，先和最终结果分开核对。
如果单次尝试内部已经翻倍，沿[请求和轨迹归属](docs/development/result-rules.md)排查。
如果单次计数正确，再检查指标挑选了哪些尝试，并用同一份脱敏结果重建报告。

## 修改边界

- [允许的源码依赖](docs/development/architecture.md#允许的源码依赖)由[依赖检查脚本](scripts/check-dependencies.mjs)核对。不要在 CLI、配置解析器或通用引擎中追加题库特例。
- [新增组件](docs/development/README.md#第一次新增组件)前，先判断能否复用现有协议和公共角色。配置校验阶段不启动服务。
- [运行流程与资源所有权](docs/development/architecture.md#运行流程与资源所有权)决定失败时由谁停止进程、归还租约和保存证据。
- 运行环境、测试范围及 PR 交付见[贡献指南](CONTRIBUTING.md)，专项约束见[开发入口](AGENTS.md#按任务读取)。
