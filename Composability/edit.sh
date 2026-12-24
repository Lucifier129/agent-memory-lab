#!/bin/bash
set -eu
d=$1;v=$2
mkdir -p "$v"
for a in D S T; do
 b="$d/edit$v$a"
 if ! test -f "$b/end";then
  mkdir "$b";mkdir "$b/work"
  cp -R "base/$a" "$b/work/mem"
  cp ask run books/B/{source.txt,wiki.md} "$b/work/"
  cp "$ROOT/packages/lang/bin/ladec-native" "$b/work/ladec"
  node --input-type=module -e 'import {learn} from "./extensions.mjs";process.stdout.write(learn(...process.argv.slice(1)))' "$a" "$v" > "$b/prompt"
  bash launch.sh "$b" &
  pids+=("$!")
 fi
done
for p in "${pids[@]}";do wait "$p";done
for a in D S T;do
 test -d "$v/$a" || cp -R "$d/edit$v$a/work/mem" "$v/$a"
done
