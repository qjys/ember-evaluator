# 开发、评审与合入

从[开发入口](AGENTS.md)选取适用的专项规范。
按[源码与测试地图](ARCHITECTURE.md)定位入口，先用最小输入说明当前行为和预期差异。
例如修复续跑时重复计数，应同时核对最终结果和包含重试的累计值。

## 准备工作区

开发分支通常以 `develop` 为目标，维护分支以任务指定的目标为准。
先用 `git remote -v` 在本机确认哪个远端指向官方仓库，避免把 Fork 的默认分支当作基线。
以下示例假设官方远端名为 `upstream`，仅在新建分支时执行。

```bash
git status --short --branch
git fetch upstream develop
git switch -c docs/example upstream/develop --no-track
```

按 [package.json](package.json) 准备 Node.js 和 pnpm，在根目录执行 `pnpm install --frozen-lockfile`，安装时自动构建。
用 `node dist/cli.js --help` 检查本地构建，修改源码后执行 `pnpm build` 再验证 CLI。
容器内沿用 npm 和 `npm ci`。

## 确定改动范围

- 大功能、跨模块重构、共享接口或持久化格式变化，先确认设计和影响范围，再拆任务、实施、验收。已有设计覆盖时直接引用。记录路径和保留期见[文档规范](docs/AGENTS.md)。
- 设计写明问题、约束、方案取舍、兼容性和失败后的恢复。任务写明目标、实现路径、验收条件和本次结果。需要长期保留的行为写入对应指南，PR 应能脱离本地记录独立阅读。
- 小修复和文字调整可直接修改。先读契约、实现与相关测试，尽量用可观察行为说明修复，避免照抄实现写断言。

## TypeScript 代码风格

- 使用 ESM 和现有 `NodeNext` 配置；本地相对导入写 `.js` 扩展名，Node 内置模块使用 `node:` 前缀，纯类型使用 `import type` / `export type`。
- 保持 `strict`、`noUncheckedIndexedAccess`、`exactOptionalPropertyTypes` 等检查，不通过关闭规则规避类型问题。外部输入先用 `unknown` 接收并收窄，避免无依据的 `any`、类型断言和非空断言。
- 使用两个空格缩进、双引号和分号；文件为 UTF-8、LF，并以换行结束。遵循邻近代码，避免把无关格式化混入功能提交。
- 文件名使用 `kebab-case`，变量与函数使用 `camelCase`，类型与类使用 `PascalCase`；固定常量可用 `UPPER_SNAKE_CASE`。名称说明职责，避免含糊缩写。
- 对外接口和协议声明清晰的参数、返回类型；内部局部变量优先使用类型推断。区分字段缺省、`undefined` 和 `null`，遵循现有契约，不随意互换。
- 函数保持单一职责，按模块划分职责；共享逻辑在出现明确复用时抽取，避免为假设的扩展增加抽象。
- 异步工作使用 `async` / `await`；I/O 和长任务遵循接口传递 `AbortSignal`，取消时停止子进程或远端工作。资源通过 `try/finally`、`dispose()` 或 Cordis 生命周期释放。
- 异常包含可定位的上下文，包装异常时保留 `cause`；不吞掉异常或把失败伪装为成功。输出日志、配置、结果和轨迹时不得泄露 API key 等认证信息。
- 预热失败的调试信息只显示脱敏后的步骤和结构化错误原因，限制长度并保留末端原因。验证普通输出、错误分类和退出码不受调试开关影响。
- 使用 `node:path` 处理宿主路径；容器内路径明确使用 POSIX 语义。执行程序优先传独立的 executable / args，不把未经处理的输入拼成 shell 命令。
- 注释解释约束、原因和非显然的边界，不重复代码字面含义。变更公共类型、协议或结果结构时，同时检查序列化、续跑兼容和相关消费者。

## 按影响范围验证

| 改动 | 执行与检查 | 交付证据 |
| --- | --- | --- |
| 文档 | `node scripts/check-docs.mjs`，复核中英文、命令和示例 | 从入口走到目标，记录实际输出与未验证步骤 |
| 局部修复 | 例如 `pnpm test --run tests/integration/config-commands.test.ts` | 原失败输入、修复后结果及相邻失败路径 |
| 跨模块、契约或依赖 | 依次运行下方命令，依赖违规清单须为空 | 报告通过、失败及跳过项。涉及序列化时核对旧输入、续跑和离线重建 |
| 插件、运行时和部署 | [组件验收](docs/development/component-rules.md)、[运行时检查](docs/development/runtime-validation.md)及相关环境验证 | 标明真实 CLI、模拟端点、真实模型、Docker 或设备。打包变化还需验证实际安装包 |

```bash
pnpm check:dependencies
pnpm typecheck
pnpm build
pnpm test --run
```

可复用的测试数据放 `tests/fixtures/`，临时输出放 `.scratch/`。
涉及认证、外部服务、计费或删除的验证，先确认授权范围。
缺少环境时写出待验收步骤和预期结果。

## Git Commit 规范

提交信息采用以下格式，方括号内只选一个类型：

```text
[feature] 简短中文说明
[bug] 简短中文说明
[docs] 简短中文说明
```

- `feature`：新增或调整功能；代码重构按实际目的选择 `feature` 或 `bug`。
- `bug`：修复问题。
- `docs`：修改文档。
- message 保持简短，用一行概括主要改动，不展开实施过程或验证细节。
- message 不写作者信息，不添加 `Author`、`Co-authored-by` 或其他署名。
- 每个提交围绕一个明确目的；提交前检查 diff 和暂存区，只提交本次任务相关改动，不覆盖或夹带其他人的工作。
- 依赖变更同步更新 `package.json`、本地 `pnpm-lock.yaml` 和容器运行时 `package-lock.json`；使用 `npm install --package-lock-only --ignore-scripts` 更新容器锁，不用 npm 重装本地依赖。构建会检查容器锁与依赖声明的一致性。不提交 key、真实认证配置、依赖目录、构建产物、缓存或临时测试输出；不强制加入被忽略的临时文件。

示例：

```text
[feature] 支持固定种子的随机采样
[bug] 修复取消任务后的产物收集
[docs] 补充插件开发与加载说明
```

## 从草稿到合入

1. **提交前**运行 `git diff --check` 和 `git diff --cached`，检查暂存范围。确认目标仓库、分支和 [Workflow 触发条件](.github/workflows)，区分本地验证、远端检查和[跨平台同步](docs/development/gitcode-sync.md)。
2. **准备 PR** 时比对目标分支。例如 `git diff --stat upstream/develop...HEAD` 只显示已提交的分支差异。尚在迭代时使用 Draft，按[模板](.github/pull_request_template.md)写出行为差异、重现方法和实际证据。只在任务授权范围内推送和发起 PR。
3. **请求评审前**核对最后一次提交和验证范围，把用户可见变化同步到指南和示例。列出仍需设备或服务验证的项目，准备好后再转为 Ready for review。
4. **评审与合入**时复查目标分支、最新提交、冲突、未解决意见和仓库要求的检查。新提交影响原结论时重新验证。由有合入权限且获授权的维护者执行合入，合入后确认目标分支包含预期变更。
