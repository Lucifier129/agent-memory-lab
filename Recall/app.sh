#!/bin/bash
set -eu
root=${ROOT:-$PWD}
cd "$(dirname "$0")"
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
for i in 1 2 3;do cp "states/M$i/policy.lade" "$dir/p$i.lade";done
cp src/{text,receipt,oracle}.lade app/*.lade "$dir/"
"$root/packages/lang/bin/ladec" "$dir"/*.lade --root-dir "$dir" --target ts --out-dir out/app
for f in out/app/{service,view,controls}.ts;do
 if [[ -e "$f" ]];then "$root/node_modules/.bin/esbuild" "$f" --bundle --format=esm --platform=neutral --outfile="${f%.ts}.mjs" --log-level=error;fi
done
