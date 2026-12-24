#!/bin/bash
set -eu
base=$1;work=$2; book=$3
mkdir -p "$work/$book/author"
cp "books/$book/source.txt" "$work/$book/author/"
cp "books/$book/task.txt" "$work/$book/author.prompt"
cp "$base/packages/lang/bin/ladec-native" "$work/$book/author/ladec"
bash exec.sh "$work/$book" author
cp "$work/$book/author/"{wiki.md,roles.lade} "books/$book/"
jq -rs 'map(select(.type=="turn.completed"))[0].usage' "$work/$book/author.log" > "books/$book/usage.json"
