#!/bin/bash
set -eu
d=$1; b=$2; a=$3
choice=$(awk -F'\t' '$1==6{print $6;exit}' results/ucb.tsv)
test -n "$choice"
test "$choice" = "$(node rank.mjs | cut -d" " -f2-)"
for i in 9 10;do
 dir="$d/g$b$i$a"
 if test -f "$dir/ready";then continue;fi
 mkdir "$dir";mkdir "$dir/work"
 cp -R "$d/edit$b$a/saved" "$dir/work/mem"
 cp run "books/$b/source.txt" "$dir/work/"
 cp "$ROOT/packages/lang/bin/ladec-native" "$dir/work/ladec"
 if test "$a" = P;then cp ask "$dir/work/";fi
 node --input-type=module -e 'import {question,prompt} from "./make.mjs";const [b,i,a,l]=process.argv.slice(1); process.stdout.write(prompt(question(b,i,l),a))' "$b" "$i" "$a" "$choice" > "$dir/prompt"
 echo "$choice" > "$dir/leaf"
 bash launch.sh "$dir"
 cmp "books/$b/source.txt" "$dir/work/source.txt"
 cp -R "$dir/work/mem" "$dir/saved"
 touch "$dir/ready"
done
