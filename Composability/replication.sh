#!/bin/bash
set -eu
d=$1/replication
mkdir -p "$d"
for i in 22 31;do
 v=count
 if [[ $i = 31 ]];then v=rank;fi
 for s in base "$v"; do bash new-triple.sh "$d" "$i" "$s" "$v"; done
done
