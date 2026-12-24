#!/bin/bash
set -eu
d=$1; b=$2; a=$3
dir="$d/edit$b$a"
if ! test -f "$dir/ready";then
 mkdir "$dir"; mkdir "$dir/work"
 cp -R "$d/$b"6"$a/saved" "$dir/work/mem"
 cp run "books/$b/source.txt" "$dir/work/"
 cp "$ROOT/packages/lang/bin/ladec-native" "$dir/work/ladec"
 cat help.txt "$a.txt" consolidate.txt > "$dir/prompt"
 if [[ $a = P ]];then cp ask "$dir/work/";cat cli.txt >> "$dir/prompt";fi
 bash launch.sh "$dir"
 cmp "books/$b/source.txt" "$dir/work/source.txt"
 cp -R "$dir/work/mem" "$dir/saved"
 touch "$dir/ready"
fi
