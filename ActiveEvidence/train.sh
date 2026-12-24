#!/bin/bash
set -eu
for i in 1 2 3 4 5 6;do
 bash one.sh "$1" "$i" train "$(node collect.mjs route)"
done
node collect.mjs route
