#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
: "${FM:?Absolute path to the official FrontierMemory checkout}"
export PYTHONDONTWRITEBYTECODE=1 LITELLM_LOCAL_MODEL_COST_MAP=True
export PYTHONPATH="$FM/src:$PWD:${PYTHONPATH:-}"
test "$(git -C "$FM" rev-parse HEAD)" = 475c3b4722daea2ceb7ce4154631106bd192fc51
python -m pytest -q validate.py --disable-warnings -p no:cacheprovider "$FM/tests/test_agents.py" "$FM/tests/test_memory_and_corpus.py" "$FM/tests/test_cli_score_bundle.py"
python run.py smoke
