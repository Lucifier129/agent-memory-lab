#!/bin/bash
set -eu
dir=$1
a=$(pwd)
for mode in F K D; do
  mkdir "$dir/$mode"
  cp -R out adapter.mjs reader.mjs "$dir/$mode"
  echo "$mode" > "$dir/$mode/mode"
  (cd "$dir/$mode"; node reader.mjs > "$dir/$mode.test")
done
cmp "$dir/K.test" "$dir/F.test"
cmp "$dir/D.test" "$dir/F.test"
for mode in F K D; do
  (cd "$dir/$mode"; codex exec --no-subagents --no-read-memories --web-search disabled --skip-git-repo-check --ephemeral --effort low -s read-only -C "$PWD" --json -o "$dir/$mode.last" - < "$a/reader.txt" > "$dir/$mode.log" 2> "$dir/$mode.err") &
done
wait
