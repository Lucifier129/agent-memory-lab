#!/bin/bash
set -eu
root=${ROOT:-$PWD}
cd "$(dirname "$0")"
"$root/node_modules/.bin/esbuild" tool.mjs --bundle --platform=node --format=esm --outfile=memory.mjs
