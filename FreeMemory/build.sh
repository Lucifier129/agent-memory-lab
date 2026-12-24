#!/bin/bash
set -eu
cd "$(dirname "$0")"
: "${ROOT:=$PWD/../../lade}"
"${COMPILER:-$ROOT/packages/lang/bin/ladec}" engine.lade --target ts --out-dir out
"$ROOT/node_modules/.bin/esbuild" out/engine.ts --bundle --platform=node --format=esm --outfile=out/engine.mjs
tmp=$(mktemp -d)
cat engine.lade diagnostics.lade > "$tmp/augmented.lade"
"${COMPILER:-$ROOT/packages/lang/bin/ladec}" "$tmp/augmented.lade" --target ts --out-dir "$tmp/exp"
"$ROOT/node_modules/.bin/esbuild" "$tmp/exp/augmented.ts" --bundle --platform=node --format=esm --outfile=out/diagnose.mjs
