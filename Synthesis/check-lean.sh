#!/bin/bash
set -eu
root=${ROOT:-$PWD}
cd "$(dirname "$0")"
lean=${LEAN:-"$root/.tools/lean-4.36.0/bin/lean"}
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
"$lean" --run tests/Plans.lean > "$d/plans"
LC_ALL=C sort "$d/plans" | cmp - plans.txt
cat tests/Plans.lean negative.lean.txt > "$d/Bad.lean"
if "$lean" "$d/Bad.lean" >"$d/failure" 2>&1;then exit 1;fi
grep -i 'type mismatch' "$d/failure"
echo 'Lean generated every archived plan and rejected a missing filter.'
