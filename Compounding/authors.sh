#!/bin/bash
set -eu
for b in B C; do
 d=$1/build$b
 mkdir "$d"; mkdir -p "$d/work/mem"
 cp books/$b/source.txt "$d/work/"
 cp author.txt "$d/prompt"
 bash launch.sh "$d" &
 pids+=("$!")
done
for p in "${pids[@]}"; do wait "$p";done
