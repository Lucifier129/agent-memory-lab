#!/bin/bash
set -eu
d=$1
while [[ ! -f runs/q11-6.json || ! -f runs/q12-6.json ]];do sleep 3;done
l=$(node collect.mjs route)
function warm_probe() {
 i=$1;job=$d/w$i
 if [[ -f runs/w$i.json ]];then return;fi
 if [[ ! -f "$job/end" ]];then
 node collect.mjs prep "$job" w$i "$i" 6 "$l"
 node warm.mjs prep "$job" "$i" "$l"
 bash launch.sh "$job"
 fi
 node warm.mjs save "$job" "$i" "$l"
}
for k in 13 15 17;do
 warm_probe "$k" &
 p=$!
 warm_probe "$((k+1))"
 wait "$p"
done
