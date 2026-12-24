#!/bin/bash
# Offline. From Lade checkout use bash /path/to/Trial4/replay.sh [--measure].
# With --measure run fresh benchmarks and save them separately.
set -eu
export ROOT=${ROOT:-$PWD}
a=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$a"
cp -R src negative results ./*.mjs ./*.sh "$tmp/"
cd "$tmp"
rm -f src/*.agdai
bash build.sh
(cd src && "$ROOT/.tools/agda-2.9.0/agda" --no-libraries Witness.agda)
bash negative.sh
node client-data.mjs
node audit.mjs
node sequence.mjs
node stats.mjs
for name in summary repeated-summary index audit broken sequence session-summary; do
 cmp "results/$name.tsv" "$a/results/$name.tsv"
done
echo 'Reproduced proof checks, expected rejections, client observations, repairs and archived statistics.'
if test "${1:-}" = --measure; then
 node bench.mjs
 node locality.mjs
 node stream.mjs
 node stats.mjs
 d=$(mktemp -d "$a/measure.XXXXXX")
 cp results/*.tsv "$d"
 echo "$d"
fi
