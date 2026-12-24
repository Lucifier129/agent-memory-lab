#!/bin/bash
set -eu
dir=$1
if [ "$#" = 1 ]; then
 export dir
 node -p "require('./transfer.json').ids.join(' ')" | xargs -P 1 -n 1 bash -c 'bash transfer.sh "$dir" "$1"' _
 exit
fi
i=$2
node prepare.mjs "$dir" "$i" delta long W
d="$dir/r$i"
cp -R "$d/C" "$d/S"
echo S > "$d/S/arm"
cp out/fault.ts "$d/S/out/"
ln -s engine.ts "$d/S/out/engine.js"
cp stale.mjs "$d/S/read.mjs"
cp task.txt "$d/S.prompt"
arms=(W C S)
for j in 0 1 2; do
  bash exec.sh "$d" "${arms[$(((j+i)%3))]}" &
  pid[$j]=$!
  sleep 1
done
for p in "${pid[@]}"; do wait "$p"; done
