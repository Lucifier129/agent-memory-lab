#!/bin/bash
# Optional new paid model runs. Copy elsewhere to preserve the frozen archive.
set -eu
base=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
echo "New study in $tmp"
cd "$base"
cp -R src books out *.mjs *.sh *.json *.sha256 task.txt "$tmp/"
cd "$tmp"
for f in out/*.ts; do ln -sf "$(basename "$f")" "${f%.ts}.js"; done
mkdir runs results jobs
d="$tmp/jobs"
bash pair.sh "$d" 1 one short W
bash pair.sh "$d" 2 delta short W
bash pair.sh "$d" 3 one long W
bash pair.sh "$d" 4 delta long W
bash adaptive.sh "$d"
bash phase.sh "$d" 31 W
bash extend.sh "$d"
bash transfer.sh "$d"
bash sparse.sh "$d"
node score.mjs "$d" --all
node summary.mjs
node robustness.mjs
