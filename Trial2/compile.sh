#!/bin/bash
set -eu
root=${ROOT:-$PWD}
cd "$(dirname "$0")"
"$root"/packages/lang/bin/ladec "$PWD"/src/*.lade --root-dir "$PWD"/src --target ts --out-dir out
for name in book bridge read chain sample; do ln -sf "$name.ts" "out/$name.js"; done
