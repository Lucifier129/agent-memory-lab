#!/bin/bash
set -eu
d=$1; b=$2; i=$3; leaf=$4; shift 4
for a in "$@";do
 if [[ -f "$d/$b$i$a/ready" ]];then continue; fi
 bash stage.sh "$d" "$b" "$i" "$a" "$leaf" &
 pids+=("$!")
 sleep 0.5
done
ok=0
for p in "${pids[@]}"; do wait "$p" || ok=1;done
exit "$ok"
