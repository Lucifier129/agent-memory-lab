#!/bin/bash
set -eu
for i in 1 2 3 4;do
  leaf=$(node -p "require('./protocol.json').orders.$2[$i-1]")
  if ((i%2));then arms='T P';else arms='P T';fi
  bash batch.sh "$1" "$2" "$i" "$leaf" $arms
done
