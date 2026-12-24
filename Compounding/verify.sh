#!/bin/bash
# Offline. With --compile run from the Lade checkout.
set -eu
export ROOT=${ROOT:-$PWD}
base=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$base"
shasum -a 256 -c manifest.sha256 > "$work/manifest"
cp -R books src out runs tools excluded *.mjs *.sh *.json *.txt *.sha256 ask run "$work/"
cd "$work"
mkdir results
for file in frozen search forks packaging;do shasum -a 256 -c "$file.sha256" > "$file.check";done
if [[ ${1:-} = --compile ]];then
 rm -rf out tools
 bash compile.sh
 bash build-tools.sh
fi
node report.mjs
node curves.mjs
node states.mjs
node verify-data.mjs
node test-tools.mjs
for file in "$base"/results/*.tsv "$base"/results/*.svg; do cmp "$file" "results/$(basename "$file")";done
cat results/gate.tsv
echo 'Matched all decisions, session scores, trajectories and the plot.'
