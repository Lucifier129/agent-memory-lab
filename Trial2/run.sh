#!/bin/bash
# Invoke one pair on local Codex (chargeable). Pass a fresh scratch root and a batch number 1..16.
set -eu
a=$(cd "$(dirname "$0")" && pwd)
d=$1
i=$2
one() {
  local arm=$1
  local j=$arm$i
  mkdir "$d/$j"
  cp "$a/read.mjs" "$d/$j"
  mkdir "$d/$j/out"
  cp "$a"/out/{book,read,bridge}.ts "$d/$j/out"
  (cd "$d/$j/out"; ln -s book.ts book.js; ln -s bridge.ts bridge.js)
  cp "$a/eval/$i.tsv" "$d/$j/rows"
  echo "$arm" > "$d/$j/arm"
  cat "$a/eval/task.txt" "$a/eval/$i.tsv" > "$d/$j.prompt"
  cd "$d/$j"
  node -p 'Date.now()' > "$d/$j.start"
  codex exec --ephemeral --skip-git-repo-check --no-read-memories --no-subagents --web-search disabled -s read-only --effort low -C "$PWD" --json -o "$d/$j.last" - < "$d/$j.prompt" > "$d/$j.log" 2> "$d/$j.err"
  node -p 'Date.now()' > "$d/$j.end"
}
other=F
if ((i>8)); then other=E; fi
if ((i%2)); then one "$other" & pid=$!; sleep 1; one C; else one C & pid=$!; sleep 1; one "$other"; fi
wait "$pid"
