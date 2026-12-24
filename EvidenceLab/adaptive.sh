#!/bin/bash
set -eu
dir=$1
for i in 5 6 7 8; do
 read -r count family depth <<< "$(node score.mjs "$dir")"
 if ((count>=i)); then continue; fi
 test "$count" = "$((i-1))"
 bash pair.sh "$dir" "$i" "$family" "$depth" W
done
node score.mjs "$dir"
