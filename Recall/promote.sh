#!/bin/bash
set -eu
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
for v in 2 3;do
 for a in D P E;do
  name=$a$v
  mkdir -p states/$name
  node promote.mjs source "$name" > "states/$name/policy.lade"
  cp "states/$name/policy.lade" "$d/$name.lade"
 done
done
"$ROOT/packages/lang/bin/ladec" "$d"/*.lade --root-dir "$d" --target ts --out-dir out/admit
for f in out/admit/*.ts;do "$ROOT/node_modules/.bin/esbuild" "$f" --bundle --format=esm --platform=node --outfile="${f%.ts}.mjs" --log-level=error;done
node promote.mjs admit
