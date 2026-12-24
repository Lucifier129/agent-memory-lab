#!/bin/bash
# macOS. Run from the Lade root. Offline by default. Use an empty, new output directory.
# bash /path/to/Trial1/prepare-sessions.sh /absolute/new/directory
# Optional fresh calls (chargeable) from that directory:
#   bash agent.sh wiki workspace-write medium
#   bash agent.sh P1 read-only low
# Readers use the *archived* builds, even if a builder is run again.
set -eu
a=$(cd "$(dirname "$0")" && pwd)
export ROOT=${ROOT:-$PWD}
dest=${1:?Specify a fresh output directory}
mkdir "$dest"
cd "$dest"
cp "$a/tools/agent.sh" .
mkdir prep
cp "$a/build/book.lade" "$a/tools/bridge.lade" prep/
"$ROOT/packages/lang/bin/ladec" "$PWD"/prep/*.lade --target ts --root-dir "$PWD/prep" --out-dir prep/out
for job in index code wiki formal; do
  mkdir "$job"
  cp "$a/build/prompts/$job.prompt" .
  cp "$a/input/source.txt" "$job/"
  case "$job" in
    index|code) cp "$a/build/prompts/examples.txt" "$job/"; cp "$ROOT/packages/lang/bin/ladec-native" "$job/ladec" ;;
    formal) ln -s "$ROOT/.tools/lean-4.36.0/bin/lean" formal/lean ;;
  esac
done
for g in N R W F C T V P; do
  for i in 1 2; do
    job=$g$i
    bash "$a/tools/long.sh" "$a" "${job}L"
    for suffix in '' L; do
      cmp "$job$suffix.prompt" "$a/results/raw/$job$suffix.prompt"
      cmp "$job$suffix/memory.txt" "$a/packets/$g.txt"
    done
  done
done
echo "Session inputs prepared. No model calls."
