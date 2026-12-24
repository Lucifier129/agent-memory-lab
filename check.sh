#!/bin/sh
# Usage from the Lade checkout: sh /path/to/check.sh /path/to/xiyouji
# Requires the Lade toolchain, Node 24 and Cargo with wasm32-unknown-unknown.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
root=$(pwd)
src=$(cd "${1:?provide a checkout of book-into-code/xiyouji at b50e9da}" && pwd)
test "$(git -C "$src" rev-parse HEAD)" = b50e9da4e0e2bb097370ead005775f46eb3bc89d || { echo 'Expected book-into-code/xiyouji at b50e9da' >&2; exit 1; }
export PATH="$HOME/.cargo/bin:$PATH"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp "$here/Return.agda" "$here/Replay.mjs" "$tmp/"
"$root/.tools/lean-4.36.0/bin/lean" "$here/Knowledge.lean"
"$root/.tools/agda-2.9.0/agda" --safe -i "$tmp" "$tmp/Return.agda"
"$root/packages/lang/bin/ladec" "$here/Branches.lade" --strict-portable --target ts --root-dir "$here" --out-dir "$tmp"
cargo build --locked --manifest-path "$src/game/rules/Cargo.toml" --release --target wasm32-unknown-unknown --target-dir "$tmp/build" --lib
node "$tmp/Replay.mjs" "$src" "$tmp/build/wasm32-unknown-unknown/release/xiyouji_world.wasm"
