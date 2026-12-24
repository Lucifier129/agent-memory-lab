#!/bin/bash
set -eu
for i in 2 4;do
 for b in B C;do
  leaf=$(node -p "require('./protocol.json').orders.$b[$i-1]")
  bash batch.sh "$1" "$b" "$i" "$leaf" F
 done
done
