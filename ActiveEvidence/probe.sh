#!/bin/bash
set -eu
test -f runs/train6.json
l=$(node collect.mjs route)
for i in 11 12 13 14 15 16 17 18;do
 pids=()
 arms=(T 1 3 6)
 for j in 0 1 2 3;do
  bash one.sh "$1" "$i" "${arms[$(((i+j)%4))]}" "$l" &
  pids+=("$!")
  sleep 0.4
 done
 for p in "${pids[@]}";do wait "$p";done
done
