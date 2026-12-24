#!/bin/bash
set -eu
"$ROOT/packages/lang/bin/ladec" "$PWD"/core/*.lade --root-dir "$PWD/core" --target ts --out-dir out
for f in out/*.ts;do "$ROOT/node_modules/.bin/esbuild" "$f" --bundle --platform=node --format=esm --outfile="${f%.ts}.mjs" --log-level=error;done
