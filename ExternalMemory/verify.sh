#!/bin/bash
# Offline, run from the extracted package. Set PY, CL, COMPILER and optionally ROOT.
set -euo pipefail
cd "$(dirname "$0")"
src=$PWD
base=${J:-/tmp/cm-$(id -u)-1224}
export PY=${PY:-"$base/env/bin/python"}
export CL=${CL:-"$base/slice"}
export COMPILER=${COMPILER:-"$base/ladec"}
export ROOT=${ROOT:-$PWD/../../lade}
export PYTHONDONTWRITEBYTECODE=1
export ARCHIVE=${ARCHIVE:-"$base/cl"}
sed 's@db/env.py@db/original.py@' database.sha256 |shasum -a 256 -c - >/dev/null
test -x "$COMPILER" && test -x "$PY" || { echo "Set PY and COMPILER to absolute executable paths";exit 2; }
for f in frozen analysis limited stop external manifest;do shasum -a 256 -c "$f.sha256" > /dev/null;done
(cd "$CL";shasum -a 256 -c "$src/upstream.sha256" >/dev/null)
J=$(mktemp -d)
export J
trap 'rm -rf "$J"' EXIT
cp -R "$src" "$J/replay"
cd "$J/replay"
if [[ -x "$ROOT/packages/lang/bin/ladec" && -x "$ROOT/node_modules/.bin/esbuild" ]];then bash build.sh;fi
if [[ ${1:-all} != db ]];then
 # Only extend the watchdog for offline CPU work. Preserve recorded response deadlines.
 for job in limited short-effect audit effect;do
  sed -E 's/timeout:(8000|9000)/timeout:60000/g' "$job.mjs" > .offline.mjs
  node .offline.mjs
 done
 node stop.mjs
 node cache.mjs
 node support.mjs
 (cd "$ARCHIVE";shasum -a 256 -c "$src/archive.sha256" >/dev/null)
 node external.mjs
 bash sensitivity/run.sh
 cmp sensitivity/selection.tsv "$src/sensitivity/selection.tsv"
 node summarize.mjs subset results
 node viewer.mjs
 for f in results/*.tsv subset/*.tsv results/selected.txt subset/selected.txt results/index.html;do
   if [[ "$f" != results/db.tsv ]];then cmp "$f" "$src/$f";fi
 done
 echo "Spectrum: actions, scores, costs, tree decisions and paired tables reproduced."
fi
if [[ ${1:-all} != spectrum ]];then
 # Offline rerun only. Original SQL calls kept the official 10-second limit.
 # Compare every returned observation verbatim even on a slower host.
 if [[ ${STRICT_SQL_CLOCK:-0} != 1 ]];then
  sed -i.bak "s/^task=DatabaseExploration/import src.tasks.database_exploration.task as upstream; upstream.SQL_QUERY_TIMEOUT_SECONDS=120; task=DatabaseExploration/" db/env.py
 fi
 node database.mjs verify
 node sqlstats.mjs >/dev/null
 cmp results/db.tsv "$src/results/db.tsv"
 echo "Database: actions, observations, scores and costs reproduced."
fi
