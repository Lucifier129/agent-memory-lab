#!/bin/bash
# Optional PAID reader replication with identical original agent-created memories.
# Launch from a Lade checkout with codex installed and configured.
set -eu
export ROOT=${ROOT:-$PWD}
base=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
echo "$work"
cd "$base"
cp -R books base count rank src tests out training *.mjs *.sh *.txt *.json run ask "$work/"
mkdir "$work"/{jobs,runs,results}
cp runs/build*.json runs/edit*.json "$work/runs/"
cd "$work"
d=$work/jobs
bash warm.sh "$d"
bash advance.sh "$d"
bash growth.sh "$d" count
bash growth.sh "$d" rank
bash replication.sh "$d"
node collect.mjs "$d"
bash collect-review.sh "$d"
node report.mjs
node review.mjs
node audit.mjs
node equivalence.mjs
