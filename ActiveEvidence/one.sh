#!/bin/bash
set -eu
d=$1;i=$2;a=$3;l=$4
id=$a$i
if [[ "$a" != train ]];then id=q$i-$a;fi
if [[ -f runs/$id.json ]];then exit;fi
if [[ ! -f "$d/$id/end" ]];then
 node collect.mjs prep "$d/$id" "$id" "$i" "$a" "$l"
 bash launch.sh "$d/$id"
fi
node collect.mjs save "$d/$id" "$id" "$i" "$a" "$l"
