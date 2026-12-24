#!/bin/bash
set -eu
d=$1
for a in D S T;do
 dir=$d/build$a
 mkdir "$dir"; mkdir -p "$dir/work/mem"
 cp -R training "$dir/work/"
 cp run ask books/B/source.txt "$dir/work/"
 cp training/notes.md "$dir/work/mem/index.md"
 cp "$ROOT/packages/lang/bin/ladec-native" "$dir/work/ladec"
 cat basic.txt build.txt > "$dir/prompt"
 if [[ $a != T ]];then cat compute.txt >> "$dir/prompt";fi
 cat "$a.txt" >> "$dir/prompt"
 bash launch.sh "$dir" &
 pids+=("$!")
done
for p in "${pids[@]}";do wait "$p";done
