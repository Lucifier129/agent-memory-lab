#!/bin/bash
# Optional new paid sessions with the original shared author states. Run from Lade root.
set -eu
export ROOT=${ROOT:-$PWD}
base=$(cd "$(dirname "$0")" && pwd)
d=$(mktemp -d)
echo "Study in $d"
cd "$base"
cp -R books src *.mjs *.sh *.txt *.json ask run "$d/"
mkdir "$d/runs" "$d/results" "$d/jobs"
cp runs/build*.json "$d/runs/"
cd "$d"
bash compile.sh
j=$d/jobs
bash controls.sh "$j" & ctrl=$!
bash warm.sh "$j" B & warm=$!
bash warm.sh "$j" C
wait "$warm";wait "$ctrl"
bash continue.sh "$j"
mkdir -p "$j/pack" "$j/age"
for b in B C;do
 for a in P T;do
  for k in 3 6;do
   mkdir "$j/age/$b$k$a"
   cp -R "$j/$b$k$a/saved" "$j/age/$b$k$a/"
  done
  mkdir "$j/pack/${b}6$a"
  cp -R "$j/${b}6$a/saved" "$j/pack/${b}6$a/"
 done
done
bash packaging.sh "$j/pack" & pkg=$!
bash forks.sh "$j/age"
wait "$pkg"
node archive.mjs "$j"
node report.mjs
node curves.mjs
node states.mjs
mkdir excluded
node verify-data.mjs
bash build-tools.sh
node test-tools.mjs
