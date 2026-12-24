#!/bin/bash
# bash EvidenceLab/verify.sh (Node 24, no model or Lade checkout needed)
# From the Lade checkout: bash /path/to/EvidenceLab/verify.sh --compile
set -eu
export ROOT=${ROOT:-$PWD}
base=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$base"
shasum -a 256 -c archive.sha256 > "$tmp/manifest-check"
cp -R src runs books *.mjs *.sh *.json *.sha256 task.txt "$tmp/"
if [ "${1:-}" != --compile ]; then cp -R out "$tmp/"; fi
cd "$tmp"
mkdir results
for f in inputs transfer sparse; do shasum -a 256 -c "$f.sha256"; done
if [ "${1:-}" = --compile ]; then
 bash build.sh
 bash compile-books.sh
 bash bundle.sh
else
 for f in out/*.ts; do ln -sf "$(basename "$f")" "${f%.ts}.js"; done
fi
node score.mjs
node summary.mjs
node robustness.mjs
for f in "$base"/results/*.tsv; do cmp "$f" "results/$(basename "$f")"; done
node smoke.mjs
echo 'Offline replay matched the frozen records and all derived tables.'
