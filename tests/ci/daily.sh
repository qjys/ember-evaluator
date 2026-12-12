#!/usr/bin/env bash
set -euo pipefail
case "$1" in
  harbor)
    docker pull "$(jq -r .nodeImage scripts/toolchain.json)"
    docker build --build-arg NODE_VERSION="$(node -p process.versions.node)" -t evaluator-git:fixture - < tests/ci/harbor.Dockerfile
    export EVALUATOR_HARBOR_DOCKER_TESTS=1 EVALUATOR_DOCKER_TEST_IMAGE=evaluator-git:fixture
    suites=(tests/integration/{harbor-docker,harbor-multistep-docker,workspace-transfer-docker}.test.ts)
    ;;
  agent)
    docker build --build-arg NODE_IMAGE="$(jq -r .nodeImage scripts/toolchain.json)" -t evaluator-dsh:fixture \
      -f tests/ci/dsh.Dockerfile src/runtimes/dsh/assets
    export EVALUATOR_TEST_REAL_DSH_IMAGE=evaluator-dsh:fixture
    export EVALUATOR_TEST_REAL_HARNESS_OUTPUT="$RUNNER_TEMP/model"
    suites=(tests/integration/real-harness-task-retry.test.ts -t 'real dsh reports')
    ;;
  operator)
    python3 -m venv "$RUNNER_TEMP/cpu"
    export PATH="$RUNNER_TEMP/cpu/bin:$PATH"
    python3 -m pip install torch==2.8.0 --index-url https://download.pytorch.org/whl/cpu
    export EVALUATOR_CI_TORCH=1
    suites=(tests/unit/kernel-python.test.ts)
    ;;
  inference) exec bash tests/ci/offline.sh inference ;;
  *) exit 2 ;;
esac
node node_modules/vitest/vitest.mjs run "${suites[@]}" --allowOnly=false --reporter=default --reporter=json --outputFile.json="$RUNNER_TEMP/daily.json"
jq -e --arg group "$1" '
  [.testResults[].assertionResults[] | select($group != "agent" or (.title | startswith("real dsh reports")))]
  | length > 0 and all(.status == "passed")' "$RUNNER_TEMP/daily.json"
