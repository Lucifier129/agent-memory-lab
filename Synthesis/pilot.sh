#!/bin/bash
set -eu
for i in 1 3;do
 bash batch.sh "$1" "$i" "$(node runner.mjs leaf "$i")" MTD &
 p=$!
 n=$((i+1))
 bash batch.sh "$1" "$n" "$(node runner.mjs leaf "$n")" MTD
 wait "$p"
done
for i in 5 6;do bash batch.sh "$1" "$i" "$(node runner.mjs route)" MTD;done
node runner.mjs route
