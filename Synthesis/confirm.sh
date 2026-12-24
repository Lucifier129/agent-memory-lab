#!/bin/bash
set -eu
d=$1
leaf=$(node runner.mjs route)
test -f runs/6D.json
if [[ ! -f runs/learn.json ]];then
 if [[ ! -f "$d/learn/end" ]];then node learn.mjs "$d/learn";bash launch.sh "$d/learn";fi
 node runner.mjs collect "$d/learn" learn
fi
node learn.mjs
for i in 11 12 13 14 15 16;do bash batch.sh "$d" "$i" "$leaf" MTSDH;done
