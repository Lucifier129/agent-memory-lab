#!/bin/bash
set -eu
d=$1;a=$2;v=$3;id=$a$v
if [[ -e runs/$id.json ]];then exit;fi
if [[ ! -f "$d/$id/end" ]];then
 node io.mjs init "$d/$id" "$id" "$a" "$v" "${4:-}"
 bash launch.sh "$d/$id"
fi
node io.mjs save "$d/$id" "$id"
