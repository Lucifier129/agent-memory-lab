#!/bin/bash
set -eu
export ROOT=${ROOT:-$PWD}
cd "$(dirname "$0")"
"$ROOT/packages/lang/bin/ladec" "$PWD"/src/*.lade --root-dir "$PWD/src" --target ts --out-dir out
for f in out/*.ts;do "$ROOT/node_modules/.bin/esbuild" "$f" --bundle --platform=node --format=esm --outfile="${f%.ts}.mjs" --log-level=error;done
