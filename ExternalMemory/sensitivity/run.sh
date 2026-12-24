#!/bin/bash
set -eu
if test -x "$ROOT/packages/lang/bin/ladec" && test -x "$ROOT/node_modules/.bin/esbuild";then
 d=$(mktemp -d)
 trap 'rm -rf "$d"' EXIT
 "$ROOT/packages/lang/bin/ladec" sensitivity/search.lade --root-dir "$PWD" --target ts --out-dir "$d"
 "$ROOT/node_modules/.bin/esbuild" "$d/sensitivity/search.ts" --bundle --platform=node --format=esm --outfile=sensitivity/search.mjs --log-level=error
fi
node sensitivity/load.mjs
