#!/bin/bash
set -eu
l=$(node cases.mjs route)
for i in 17 18 19 40 41 42;do
 arms=(D E P)
 pids=()
 for j in 0 1 2;do
  a=${arms[$(((j+i)%3))]}
  id=q$i$a
  if [ -e "runs/$id.json" ] || [ -e "$1/$id/end" ];then continue;fi
  node promote.mjs prep "$1/$id" "$i" "$a" "$l"
  bash launch.sh "$1/$id" &
  pids+=("$!")
  sleep .35
 done
 for p in "${pids[@]}";do wait "$p";done
 for a in D E P;do
  id=q$i$a
  if [ ! -e "runs/$id.json" ];then node io.mjs save "$1/$id" "$id";fi
 done
done
