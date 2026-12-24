#!/bin/bash
set -eu
d=$1; i=$2; v=$3; l=$4
arms=(D S T)
for j in 0 1 2; do
 a=${arms[$(((i+j)%3))]}
 job=$d/$i$v$a
 if test -f "$job/end";then continue;fi
 node prepare.mjs "$d" "$i" "$a" "$v" "$l"
 bash launch.sh "$job" &
 pids+=("$!")
 sleep 0.5
done
failed=0
for p in "${pids[@]}";do wait "$p" || failed=1;done
exit "$failed"
