#!/bin/bash
set -eu
dir=$1; i=$2; family=$3; depth=$4; a=$5; b=C
node prepare.mjs "$@"
if ((i%2));then x=$a;a=$b;b=$x;fi
bash exec.sh "$dir/r$i" "$a" & p=$!
sleep 1
bash exec.sh "$dir/r$i" "$b"
wait "$p"
