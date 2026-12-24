#!/bin/bash
set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
cp rank/D/lib.lade "$dir/dsl.lade"
cp rank/S/blocks.lade "$dir/special.lade"
cp tests/Equivalence.lade "$dir/"
"$ROOT/packages/lang/bin/ladec" "$dir"/*.lade --root-dir "$dir" --target ts --out-dir "$dir/out"
"$ROOT/node_modules/.bin/esbuild" "$dir/out/Equivalence.ts" --bundle --format=esm --platform=node --outfile=out/Equivalence.mjs --log-level=error
