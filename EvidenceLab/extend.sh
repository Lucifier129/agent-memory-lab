#!/bin/bash
set -eu
dir=$1
read -r n family depth <<< "$(node score.mjs "$dir")"
test "$n" -eq 16
if grep -q $'^confirm\t.*true$' results/decision.tsv; then arm=T; else arm=W; fi
bash phase.sh "$dir" 61 "$arm"
