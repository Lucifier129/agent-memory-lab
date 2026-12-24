#!/bin/bash
set -eu
dir=$1
for i in $(node -p "require('./transfer.json').ids.join(' ')"); do
 d="$dir/r$i"
 while ! test -f "$d/S.end"; do sleep 3; done
 mkdir "$d/M"
 cp -R "$d/C/out" "$d/M/out"
 cp "$d/C/"{queries.json,wiki.md} "$d/M/"
 cp out/{sparse,fault}.ts "$d/M/out/"
 ln -s engine.ts "$d/M/out/engine.js"
 ln -s fault.ts "$d/M/out/fault.js"
 echo "$i" > "$d/M/round"
 cp sparse.mjs "$d/M/read.mjs"
 cp task.txt "$d/M.prompt"
 bash exec.sh "$d" M
done
