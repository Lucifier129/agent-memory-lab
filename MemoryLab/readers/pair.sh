#!/bin/bash
set -eu
dir=$1
n=$2
a=W; b=C
if [ "$n" -ge 101 ] && [ "$n" -lt 151 ]; then a=T; fi
if ((n % 2)); then x=$a; a=$b; b=$x; fi
one(){
 node readers/prepare.mjs "$dir" "$1$n"
 bash readers/exec.sh "$dir" "$1$n"
}
one "$a" & p=$!
sleep 1
one "$b"
wait "$p"
