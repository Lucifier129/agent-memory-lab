#!/bin/bash
set -eu
for i in 1 3;do
 bash batch.sh "$1" "$i" "$(node cases.mjs leaf "$i")" &
 p=$!
 j=$((i+1))
 bash batch.sh "$1" "$j" "$(node cases.mjs leaf "$j")"
 wait "$p"
done
for i in 5 6;do bash batch.sh "$1" "$i" "$(node cases.mjs route)";done
node cases.mjs route
