#!/bin/bash
set -eu
root=${ROOT:-$PWD}
cd "$(dirname "$0")"
"$root/packages/lang/bin/ladec" snapshots/*.lade --root-dir "$PWD/snapshots" --target ts --out-dir out/policies
