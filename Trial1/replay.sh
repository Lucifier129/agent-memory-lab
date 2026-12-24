#!/bin/bash
# Run with bash /path/to/Trial1/replay.sh [--lean] from a Lade checkout (or set ROOT).
# Reads captured sessions. Does not call an LLM. Requires Node 24 and a built ladec.
set -eu
a=$(cd "$(dirname "$0")" && pwd)
root=${ROOT:-$PWD}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
(cd "$a/eval"; shasum -a 256 -c frozen.sha256; shasum -a 256 -c stress.sha256)
cd "$work"
mkdir results checks
ln -s "$a/results/raw" results/raw
ln -s "$a/eval" eval
ln -s "$a/packets" packets
cp "$a"/tools/*.{lade,mjs} "$a"/build/{book.lade,rank.lade,Form.lean} .
"$root/packages/lang/bin/ladec" "$work"/*.lade --target ts --root-dir "$work" --out-dir out
ln -s book.ts out/book.js
ln -s rank.ts out/rank.js
node retrieve.mjs "$a/input/source.txt" eval/questions.tsv eval/writes.tsv > R.txt
cmp R.txt packets/R.txt
cmp "$a/build/wiki.md" packets/W.txt
node --input-type=module -e 'import {readText} from "./out/bridge.ts"; console.log(readText())' > F.txt
for g in C F T V P; do cmp F.txt "packets/$g.txt"; done
node generate.mjs .
cmp long.tsv eval/long.tsv
cmp keyL.tsv eval/keyL.tsv
node score.mjs .
cmp results/summary.tsv "$a/results/summary.tsv"
cmp results/items.tsv "$a/results/items.tsv"
node machine.mjs .
cmp results/machine.tsv "$a/results/machine.tsv"
cmp results/availability.tsv "$a/results/availability.tsv"
cmp results/matched-rules.tsv "$a/results/matched-rules.tsv"
check_layer() {
  echo "$1" > layer
  for suffix in '' L; do
    if test -z "$suffix"; then cp eval/writes.tsv writes.tsv; else cp eval/long.tsv writes.tsv; fi
    if test "$1" = P; then SAVE_LEAN=checks node run-checks.mjs > execution
    else node run-checks.mjs > execution; fi
    echo >> execution
    for i in 1 2; do cmp execution "results/raw/$1$i$suffix.execution"; done
  done
}
check_layer C
if test "${1:-}" = --lean; then
  ln -s "${LEAN:-$root/.tools/lean-4.36.0/bin/lean}" lean
  for g in T V P; do echo "Checking $g"; check_layer "$g"; done
  for f in checks/*.lean; do cmp "$f" "$a/$f"; done
  node negative.mjs ./lean checks > results/negative.tsv
  cmp results/negative.tsv "$a/results/negative.tsv"
fi
echo "Replay matched the recorded outputs."
