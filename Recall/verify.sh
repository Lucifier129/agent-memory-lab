#!/bin/bash
set -eu
export ROOT=${ROOT:-$PWD}
base=$(cd "$(dirname "$0")" && pwd)
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
cd "$base"
for f in manifest design trial alternative;do shasum -a 256 -c "$f.sha256" >"$d/$f";done
cp -R books app src states runs rules out tests *.sh *.mjs *.json *.txt *.tsv answer "$d/"
cd "$d"
mkdir results
if [[ ${1:-} == --compile ]];then
 rm -rf out
 bash build.sh
 bash app.sh
 bash promote.sh
fi
for v in 1 2 3;do node check-author.mjs M$v;done
node tests.mjs
node report.mjs
node promote.mjs audit
if [[ ${1:-} == --compile ]];then bash page.sh;else node page.mjs;node curve.mjs;fi
for f in "$base"/results/*.tsv;do cmp "$f" "results/$(basename "$f")";done
for f in dialogues.html curve.html;do cmp "$f" "$base/$f";done
printf '5\t7\t师徒\t悟空\t2\n' > tasks.tsv
node recall.mjs batch B 3 tasks.tsv > record.json
node recall.mjs verify B 3 tasks.tsv record.json
if node recall.mjs verify B 2 tasks.tsv record.json;then exit 1;fi
node recall.mjs probe B > probe.json
node recall.mjs diff B 2 3 悟空 师父 5 > diff.json
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {json,read} from './io.mjs'
assert.deepEqual(json('record.json'),json('probe.json').receipts[2])
const {added,removed,unchanged}=json('diff.json')[0]
assert.deepEqual([added.length,removed.length,unchanged.length],[2,2,17])
assert.ok(read('results/gates.tsv').trim().split('\n').slice(1).every(x=>x.endsWith('true')))
JS
echo "Archived sessions, policies, receipts, UI and measurements reproduced."
