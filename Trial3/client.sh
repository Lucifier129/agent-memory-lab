#!/bin/bash
set -eu
dir=$1
a=$(pwd)
for mode in R I P; do
  mkdir "$dir/$mode"
  cp -R out adapter.mjs reader.mjs "$dir/$mode"
  echo "$mode" > "$dir/$mode/mode"
  (cd "$dir/$mode"; node reader.mjs > "$dir/$mode.test")
done
cmp "$dir/I.test" "$dir/R.test"
cmp "$dir/P.test" "$dir/R.test"
for mode in R I P; do
  (cd "$dir/$mode"; codex exec --no-subagents --no-read-memories --web-search disabled --skip-git-repo-check --ephemeral --effort low -s read-only -C "$PWD" --json -o "$dir/$mode.last" - < "$a/reader.txt" > "$dir/$mode.log" 2> "$dir/$mode.err") &
done
wait
