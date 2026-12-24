#!/bin/bash
set -eu
root=${ROOT:-$PWD}
cd "$(dirname "$0")"
for v in base count rank;do
 for a in D S;do
  p=$v/$a
  dir=out/$v$a
  "$root/packages/lang/bin/ladec" "$PWD/$p"/*.lade --root-dir "$PWD/$p" --target ts --out-dir "$dir" >/dev/null
  "$root/node_modules/.bin/esbuild" "$dir/cli.ts" --bundle --format=esm --platform=node --outfile="$dir.mjs" --log-level=error
 done
done
