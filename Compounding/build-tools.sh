#!/bin/bash
set -eu
node export.mjs
for b in B C; do
 p="$PWD/tools/$b"
 "$ROOT/packages/lang/bin/ladec" "$p"/mem/*.lade --root-dir "$p/mem" --target ts --out-dir "$p/compiled"
 "$ROOT/node_modules/.bin/esbuild" "$p/entry.mjs" --bundle --platform=node --format=esm --outfile="$p/api.mjs"
 echo 'import {query} from "./api.mjs"; console.log(query(process.argv.slice(2)))' > "$p/ask.mjs"
done
