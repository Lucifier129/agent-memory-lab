#!/bin/bash
set -eu
dir=$1/replication
mkdir -p review
for part in protocol.json books base rank count;do
 if [[ ! -e "$dir/$part" ]];then ln -s "$PWD/$part" "$dir/$part";fi
done
if [[ ! -e "$dir/runs" ]];then ln -s "$PWD/review" "$dir/runs";fi
src=$PWD
cd "$dir"
node "$src/collect.mjs" "$dir"
