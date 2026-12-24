#!/bin/bash
set -eu
root=${ROOT:-$PWD}
cd "$(dirname "$0")"
for name in A B C; do
 dir="$PWD/books/$name"
 "$root/packages/lang/bin/ladec" "$dir/roles.lade" --root-dir "$dir" --target ts --out-dir "out/$name"
done
