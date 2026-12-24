#!/bin/bash
# From the Lade root: bash /path/to/MemoryLab/verify.sh [--measure]
# No new model calls. Use --measure for additional timed runs.
set -eu
export ROOT=${ROOT:-$PWD}
a=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$a"
cp -R src readers results *.mjs *.sh matrix.json "$work/"
cd "$work"
rm -f src/*.agdai
shasum -a 256 -c readers/inputs.sha256
shasum -a 256 -c readers/long.sha256
cmp readers/build/roles.lade src/roles.lade
cmp results/policy1.lade src/policy.lade
if [ "${1:-}" = --measure ]; then d=$(mktemp -d "$a/repeat.XXXXXX"); fi
for version in 0 1; do
 cp "results/policy$version.lade" src/policy.lade
 bash build.sh
 if [ "$version" = 0 ]; then sets='pilot blind1'; else sets='blind2 blind3'; fi
 for dataset in $sets; do
   node rate.mjs "$dataset"
   cmp "results/$dataset-rated.tsv" "$a/results/$dataset-rated.tsv"
   if [ "${1:-}" = --measure ]; then
     node run.mjs "$dataset"
     node rate.mjs "$dataset"
     cp results/"$dataset"*.tsv "$d/"
   fi
 done
done
node readers/score.mjs
node validate.mjs
node safety.mjs
for f in main-items main-gate main-summary extension-items extension-gate extension-summary safety faults checkpoint-roles; do
  cmp "results/$f.tsv" "$a/results/$f.tsv"
done
node tool.mjs select tail 256 39 64
node tool.mjs select shared 16 9 1
node tool.mjs select root 16 0 64
node tool.mjs role K01 2 readers/demo.txt
node tool.mjs role K01 3 readers/demo.txt
echo "Matched all recorded schedules, outputs, reader observations and scores."
