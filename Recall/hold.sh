#!/bin/bash
set -eu
test -f runs/q6M.json
test -f runs/q6T.json
for v in 1 2 3;do test -f runs/T$v.json;node check-author.mjs M$v;done
l=$(node cases.mjs route)
for i in 11 13 15 21 23 25 31 33;do
 bash batch.sh "$1" "$i" "$l" &
 p=$!
 bash batch.sh "$1" "$((i+1))" "$l"
 wait "$p"
done
