#!/bin/bash
set -eu
d=$1;i=$2;l=$3
arms=(M T F)
if ((i<10));then arms=(M T);fi
pids=()
for ((j=0;j<${#arms[@]};j++));do
 a=${arms[$(((i+j)%${#arms[@]}))]}
 id=q$i$a
 if [[ -e runs/$id.json ]];then continue;fi
 if [[ ! -e "$d/$id/end" ]];then
  node cases.mjs prep "$d/$id" "$i" "$a" "$l"
  bash launch.sh "$d/$id" &
  pids+=("$!")
  sleep .35
 fi
done
for p in "${pids[@]}";do wait "$p";done
for a in "${arms[@]}";do
 id=q$i$a
 if [[ ! -e runs/$id.json ]];then node io.mjs save "$d/$id" "$id";fi
done
