#!/bin/bash
set -eu
export ROOT=${ROOT:-$PWD}
base=$(cd "$(dirname "$0")" && pwd)
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
cd "$base"
for f in manifest frozen learn induction partial;do shasum -a 256 -c "$f.sha256" > "$dir/$f";done
cp -R books src tests out runs *.mjs *.sh *.txt *.json guide.md kb masked-kb run "$dir/"
cd "$dir"
mkdir results
if [[ ${1:-} = --compile ]];then
 rm -rf out
 bash build.sh
 bash check-lean.sh
fi
node learn.mjs
cmp history.txt "$base/history.txt"
node report.mjs
node audit.mjs
node chart.mjs
for f in "$base"/results/*.{tsv,txt,svg};do cmp "$f" "results/$(basename "$f")";done
node query.mjs 11 D input > input.json
cmp input.json sample.json
node query.mjs custom P input.json > P
node query.mjs 11 D find > D
cmp D P
node query.mjs 11 D run "$(cat D)"
echo 'Matched archived outputs and custom API.'
