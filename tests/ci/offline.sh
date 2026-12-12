#!/usr/bin/env bash
set -euo pipefail
group=$1
mounts=()
if [[ "$group" == integration ]]; then
  mounts+=(-v "$HOME/.npm/_cacache:/home/runner/.npm/_cacache")
fi
docker run --rm --init --network none --user "$(id -u):$(id -g)" \
  -v "$PWD:/repo" -w /repo -v "$(dirname "$(dirname "$(command -v node)")"):/opt/node:ro" \
  -e PATH=/opt/node/bin:/usr/local/bin:/usr/bin:/bin -e HOME=/home/runner -e CI=true \
  -e COLLECT_COVERAGE -e PREPARED_SECONDS -e npm_config_offline=true -e HF_HUB_OFFLINE=1 -e TRANSFORMERS_OFFLINE=1 \
  -e EVALUATOR_APT_TESTS=1 "${mounts[@]}" "${EVALUATOR_AGENTX_BASE:-${EVALUATOR_FUNCTIONAL_BASE:-}}" bash -ec '
    if [[ -n "$AGENTX_TEST_PYTHON" ]]; then
      cp -r src/runtimes/agentx/assets /tmp/bridge
      "$AGENTX_TEST_PYTHON" -m pip install --no-deps --no-build-isolation --no-index /tmp/bridge
    fi
    exec /usr/bin/time -v node tests/ci/run.mjs "$1"
  ' bash "$group"
