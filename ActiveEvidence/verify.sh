#!/bin/bash
set -eu
export ROOT=${ROOT:-$PWD}
base=$(cd "$(dirname "$0")" && pwd)
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
cd "$base"
for f in manifest frozen extension reuse warm;do shasum -a 256 -c "$f.sha256" >"$dir/$f";done
cp -R books src snapshots out runs *.mjs *.sh *.txt *.json lab "$dir/"
cd "$dir"
mkdir results
if [[ ${1:-} == --compile ]];then
 rm -rf out
 bash build.sh
 bash policies.sh
fi
node audit.mjs
node report.mjs
node cascade.mjs
node api-test.mjs
node chart.mjs
cmp sample.json "$base/sample.json"
for f in "$base"/results/*.{tsv,svg};do cmp "$f" "results/$(basename "$f")";done
node query.mjs walk B
echo 'Evidence and decisions matched archived results.'
