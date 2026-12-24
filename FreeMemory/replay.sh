#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
shasum -a 256 -c locked.sha256
if [[ ! -d node_modules/hyparquet ]]; then npm ci --ignore-scripts --no-fund --no-audit; fi
dir=$(mktemp -d "$PWD/repeat.XXXXXX")
cp -R out *.mjs selection.json Conflict_Resolution.parquet evaluate.py eval_other_utils.py "$dir/"
cd "$dir"
node timing.mjs test
python3 evaluate.py
for item in predictions.json graded.tsv scores.tsv; do cmp "$item" "../$item";done
echo "$dir"
cd ..
node inspect.mjs
python3 diagnose.py
