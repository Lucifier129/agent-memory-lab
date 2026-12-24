#!/bin/bash
# Run from Lade checkout, or set ROOT. No model calls. --measure repeats the benchmarks.
set -eu
export ROOT=${ROOT:-$PWD}
a=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$a"
cp -R src negative results ./*.mjs ./*.sh "$work/"
cd "$work"
rm -f src/*.agdai
bash build.sh
bash negative.sh
node stats.mjs
node check.mjs
node storage.mjs
node client-data.mjs
for f in summary.tsv reliability.tsv prefixes.tsv storage.tsv; do cmp "results/$f" "$a/results/$f"; done
echo 'Matched archived summaries, independent checks, disk imports and client observations.'
if test "${1:-}" = --measure; then
  node first-check.mjs "$ROOT/.tools/agda-2.9.0/agda"
  node bench.mjs
  node stats.mjs
  dir=$(mktemp -d "$a/repeat.XXXXXX")
  cp results/{typecheck,timing,summary}.tsv "$dir/"
  echo "$dir"
fi
