#!/bin/bash
# Offline by default. Optional --compile run from Lade repo.
set -eu
export ROOT=${ROOT:-$PWD}
base=$(cd "$(dirname "$0")" && pwd)
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
cd "$base"
shasum -a 256 -c manifest.sha256 > "$dir/chk"
cp -R books base count rank src tests out runs review training *.mjs *.sh *.sha256 *.txt *.json run ask "$dir/"
cd "$dir"
mkdir results
for f in frozen extension decision review; do shasum -a 256 -c "$f.sha256" > "$dir/check-$f";done
if [[ ${1:-} == '--compile' ]];then
 rm -rf out
 bash compile.sh
 bash tools.sh
 bash equivalence.sh
fi
node report.mjs
node review.mjs
node audit.mjs
node equivalence.mjs
node chart.mjs
for f in "$base"/results/*.tsv "$base"/results/*.svg;do cmp "$f" "results/$(basename "$f")";done
node query.mjs C rank D ids 11 172 'A #2:2 C - B @1:2 &' '妖精|妖怪|妖王|妖魔 見|看 行者|大聖|悟空|猴王'
echo 'All decisions, matching sets, session scores, controls, costs and figures matched.'
