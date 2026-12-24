#!/bin/bash
set -eu
for i in 1 2 3 4;do
 l=$(node -p "require('./protocol.json').leaves[$i-1]")
 bash triple.sh "$1" "$i" base "$l" &
 pids+=("$!")
 if ((i%2==0));then for p in "${pids[@]}";do wait "$p";done;pids=();fi
done
