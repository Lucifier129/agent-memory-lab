#!/bin/bash
set -eu
d=$1; v=$2
if [[ $v = count ]];then start=21;else start=31;fi
for i in $(seq "$start" "$((start+5))");do
 order="base $v"
 if ((i%2==0));then order="$v base";fi
 for version in $order; do
  test -f "$version/T/index.md"
  bash new-triple.sh "$d" "$i" "$version" "$v"
 done
done
