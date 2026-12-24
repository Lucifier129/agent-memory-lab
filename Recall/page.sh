#!/bin/bash
set -eu
root=${ROOT:-$PWD}
cd "$(dirname "$0")"
"$root/node_modules/.bin/esbuild" app/page.js --bundle --format=iife --platform=browser --outfile=out/web.js --log-level=error
node page.mjs
"$root/node_modules/.bin/esbuild" app/curve.js --bundle --format=iife --platform=browser --outfile=out/curve.js --log-level=error
node curve.mjs
