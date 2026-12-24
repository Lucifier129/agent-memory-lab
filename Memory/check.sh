#!/bin/sh
# From the Lade checkout, run sh /path/to/check.sh /path/to/xiyouji
# Node 24, cargo with wasm32-unknown-unknown, Lade CLI, and Agda 2.9.0.
set -eu
src=$(cd "${1:?provide a checkout of book-into-code/xiyouji at b50e9da}" && pwd)
here=$(cd "$(dirname "$0")" && pwd)
test "$(git -C "$src" rev-parse HEAD)" = b50e9da4e0e2bb097370ead005775f46eb3bc89d || { echo 'Expected book-into-code/xiyouji at b50e9da' >&2; exit 1; }
export PATH="$HOME/.cargo/bin:$PATH"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp "$here/Memory.agda" "$here/Replay.mjs" "$tmp/"
.tools/agda-2.9.0/agda --safe -i "$tmp" "$tmp/Memory.agda"
./packages/lang/bin/ladec "$here/Branches.lade" "$here/Visibility.lade" --strict-portable --target ts --root-dir "$here" --out-dir "$tmp"
cargo build --locked --manifest-path "$src/game/rules/Cargo.toml" --release --target wasm32-unknown-unknown --target-dir "$tmp/build" --lib --quiet
node "$tmp/Replay.mjs" "$src" "$tmp/build/wasm32-unknown-unknown/release/xiyouji_world.wasm"
