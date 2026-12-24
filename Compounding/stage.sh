#!/bin/bash
set -eu
d=$1; b=$2; i=$3; a=$4; leaf=$5
dir="$d/$b$i$a"
mkdir "$dir"
mkdir "$dir/work"
from=books/$b/mem
if [[ $a != F && $i -gt 1 ]]; then
 prev=$a
 if [[ $a = D ]]; then prev=P; fi
 from="$d/$b$((i-1))$prev/saved"
fi
cp -R "$from" "$dir/work/mem"
if [[ $a = D ]];then rm -f "$dir/work/mem/"*.lade;fi
cp run books/$b/source.txt "$dir/work/"
cp "$ROOT/packages/lang/bin/ladec-native" "$dir/work/ladec"
node --input-type=module -e 'import {question,prompt} from "./make.mjs";const [b,i,a,l]=process.argv.slice(1); process.stdout.write(prompt(question(b,i,l),a))' "$b" "$i" "$a" "$leaf" > "$dir/prompt"
echo "$leaf" > "$dir/leaf"
bash launch.sh "$dir"
cmp books/$b/source.txt "$dir/work/source.txt"
mkdir "$dir/saved"
shopt -s nullglob
files=("$dir/work/mem/"*.md "$dir/work/mem/"*.tsv)
if [[ $a == P || $a == D ]];then files+=("$dir/work/mem/"*.lade);fi
for f in "${files[@]}";do test -f "$f" && ! test -L "$f" && cp "$f" "$dir/saved/";done
touch "$dir/ready"
