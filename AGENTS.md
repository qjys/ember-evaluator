# ARSI-Evaluator 开发入口

本仓库用 TypeScript 实现评测框架。
一次 Run 选出多个 EvaluationUnit，每个单元可有多次 Attempt。
框架负责调度、资源和保存，领域协议决定如何执行、判分及解释结果。

## 开发流程

1. 先看 `git status --short --branch` 和任务指定的基线，保留已有修改。读取目标目录适用的 AGENTS.md。
2. 在下表选择相关规范，从[源码与测试地图](ARCHITECTURE.md)找到实现、契约和已有测试。以当前检出的代码为准，核对 CLI 时使用本次构建的 `node dist/cli.js --help`。
3. 大功能、跨模块重构、共享接口或持久化格式变化先确认设计和影响范围，按设计、任务、实施、验收推进。已有设计可引用，小修复和文字调整可直接改。记录方式见[文档规范](docs/AGENTS.md)。
4. 只改任务所需文件。改变用户操作时同步修改相关中英文指南和 Playbook。交付时列出实际验证、失败、跳过和待验收项。

## 按任务读取

涉及多项时合并应用对应要求。只做用户操作从[用户手册](docs/users/README.zh-CN.md)开始。
找不到主题时，可在根目录运行 `node scripts/check-docs.mjs --index 续跑`，按返回的文件与行号读取相关章节。

| 正在改什么 | 先读什么 |
| --- | --- |
| TypeScript、依赖、构建、测试、提交或 PR | [贡献指南](CONTRIBUTING.md) |
| 配置、插件、Benchmark、协议、指标或报告器 | [组件注册与验收](docs/development/component-rules.md) · [按扩展类型选择教程](docs/development/README.md) |
| 调度、取消、资源、Docker、Ray、续跑 | [资源生命周期](docs/development/resource-lifecycle.md) · [隔离和恢复](docs/development/runtime-rules.md#隔离与恢复) |
| Solver、程序锁、原生会话、Hermes、JiuwenSwarm | [运行时约束](docs/development/runtime-rules.md) · [Solver 开发](docs/development/solver-development.md) |
| 用量、网关、ATIF、超时、Harbor 产物、离线报告 | [结果与用量验收](docs/development/result-rules.md) · [产物格式](docs/users/reference/artifacts.zh-CN.md) |
| 实验 YAML、Skill 或资源 | [基线和资源规则](docs/development/component-rules.md#实验基线) · [Playbook](playbook/README.md) |
| 文档、设计、任务、实验记录 | [文档规范](docs/AGENTS.md) |

## 仓库目录结构

公共契约放 `src/core/contracts`，领域实现放 `src/domains`，通用组件放 `src/plugins`。
`src/application` 装配配置和插件，`src/runtimes` 负责原生桥接，`src/infrastructure` 提供 I/O。
具体入口见[源码与测试地图](ARCHITECTURE.md)，依赖方向见[源码架构](docs/development/architecture.md#允许的源码依赖)。

## 代码开发规范

- `core` 只依赖 `core`，公共执行层不得按 Benchmark 名称或领域选择业务逻辑、权限或清理动作。领域只引用本领域及 `domains/shared` 中的领域代码。
- Solver 只接触公开任务和执行环境。答案、隐藏测试与验证材料留在验证侧。认证信息不得进入提交、日志、配置快照、报告或轨迹。
- 通过 `runStage` 和 `resources.acquire` 声明资源范围、所有权和停止条件。传递取消信号，只释放本次拥有的资源，只封存稳定文件。
- 分开记录执行事实、`assessment` 和领域结果。未知用量保留未知，明确区分真实模型、真实运行时和受控回放。
- 依照 [package.json](package.json) 选择 Node.js 和 pnpm。首次运行 `pnpm install --frozen-lockfile`。临时材料放 `.scratch/`，不要直接修改或提交 `dist/` 和 `node_modules/`。
- 按[验证清单](CONTRIBUTING.md#按影响范围验证)检查变更。提交采用 `[feature]`、`[bug]` 或 `[docs]` 加简短中文说明。提交和推送前核对范围与目标分支。
