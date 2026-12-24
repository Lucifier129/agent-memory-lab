#!/bin/bash
set -eu
d=$1
for i in 5 6;do
 node collect.mjs "$d"
 read -r n l <<< "$(node search.mjs)"
 if ((n>=i));then continue;fi
 test "$n" = "$((i-1))"
 bash triple.sh "$d" "$i" base "$l"
done
node collect.mjs "$d"
read -r n l <<< "$(node search.mjs)"
test "$n" = 6
echo "frozen $l"
export l d
seq 11 18 |xargs -P 2 -n 1 bash -c 'bash triple.sh "$d" "$1" base "$l"' _
node collect.mjs "$d"
