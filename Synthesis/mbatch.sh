#!/bin/bash
set -eu
d=$1;i=$2;l=$3;arms=$4
pids=()
for ((j=0;j<${#arms};j++));do
 k=$(((i+j)%${#arms}))
 a=${arms:k:1}
 id=x$i$a
 if [[ -f runs/$id.json ]];then continue;fi
 if [[ ! -f "$d/$id/end" ]];then
 node masked.mjs prep "$d/$id" "$id" "$l"
 bash launch.sh "$d/$id" &
 pids+=("$!")
 sleep 0.3
 fi
done
for p in "${pids[@]}";do wait "$p";done
for ((j=0;j<${#arms};j++));do
 id=x$i${arms:j:1}
 if [[ ! -f runs/$id.json ]];then node masked.mjs save "$d/$id" "$id";fi
done
