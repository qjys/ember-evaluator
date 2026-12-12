# 功能测试

在仓库根目录执行 `pnpm install --frozen-lockfile`。安装时的 `prepare` 会构建正式 CLI 和插件。修改源码后运行 `pnpm build` 更新产物。

| 命令 | 范围 |
| --- | --- |
| `pnpm check:plugins` | 分发目录中的内置组件、仓库插件和外部 Patch |
| `pnpm check:playbooks` | 主仓及插件的实验、网络和目标配置 |
| `pnpm test:unit` | 两项装配检查、单元测试、Python 算子和仓库插件单测 |
| `pnpm test:integration` | 常规集成测试和异常恢复 |
| `pnpm test:e2e` | 构建后的问答 CLI、短 AgentX 回放、推荐推理和算子 |
| `pnpm test:functional` | 串行运行三个测试组 |
| `pnpm test:coverage` | 运行三个测试组并合并 V8 覆盖率到 `coverage/summary.json` |

完整复现使用 Linux、仓库工具链、Python 3.12、Git、OpenSSL、Poppler 和 APT。首次准备 AgentX 需要下载 Python 依赖。以下命令只在临时目录构建 Python 桥接包。

```bash
mkdir -p .scratch
work=$(mktemp -d "$PWD/.scratch/cpu.XXXXXXXX")
cp -R src/runtimes/agentx/assets "$work/bridge"
python3.12 "$work/bridge/install.py" "$work/agentx"
export AGENTX_TEST_PYTHON="$work/agentx/bin/python"
EVALUATOR_APT_TESTS=1 pnpm test:functional
```

`pnpm test --run` 仍使用默认 Vitest 配置。只验证某个能力时可直接按文件运行。普通功能 CI 在断网容器内执行，只有回环网络，本地直接运行 pnpm 不提供网络隔离。无需配置模型密钥。`*.live.test.ts` 是独立的人工验收入口，不能用于常规 CI。

新测试优先放在 `tests/unit` 或 `tests/integration`。只有需要真实装配的短流程才放在 `tests/e2e`。保留最小数据和可重复的本地服务，避免下载权重和真实数据集。`inventory.mjs` 按目录分配文件，共享能力不需要按 Benchmark 或 Solver 添加 Job。安装事务、源码构建和 AISBench 由安装 CI 执行。需单独准备的环境用例在 `run.mjs` 声明归属，新增跳过不能超过已审计的数量。原始 Vitest 结果留在本地 `.scratch/functional`，汇总只读取每组的 `*-summary.json`。

每日任务使用独立的 GitHub Runner。Harbor 镜像内置微型 Git 仓库，DSH 使用锁文件和本地模型服务，AgentX 完整窗口使用离线镜像，CPU PyTorch 验证存储语义。设备事件和 Profiler 夹具只能验证采集、解析和释放逻辑，真实设备性能需另行验收。
