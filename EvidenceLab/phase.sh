#!/bin/bash
set -eu
dir=$1; first=$2; other=$3
read -r count f dep <<< "$(node score.mjs "$dir")"
test "$count" -ge 8
export dir f dep other
seq "$first" "$((first+7))" | xargs -P 2 -n 1 bash -c 'bash pair.sh "$dir" "$1" "$f" "$dep" "$other"' _
node score.mjs "$dir"
