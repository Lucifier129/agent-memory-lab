#!/bin/bash
# From the Lade checkout, bash /absolute/path/Trial2/replay.sh. No model calls.
set -eu
export ROOT=${ROOT:-$PWD}
a=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$a"
shasum -a 256 -c frozen.sha256 >/dev/null
cp -R src eval raw compile.sh score.mjs metrics.mjs trace.mjs generate.mjs "$tmp/"
cd "$tmp"
bash compile.sh
node generate.mjs
diff -qr eval "$a/eval"
node score.mjs
node trace.mjs
node metrics.mjs
for f in pairs.tsv sessions.tsv items.tsv totals.tsv errors.tsv contrast.tsv case-8-D107.tsv case-8-swapped.tsv; do cmp "$f" "$a/$f"; done
echo "Reproduced tasks, labels, tool observations, paired scores, usage and gate."
