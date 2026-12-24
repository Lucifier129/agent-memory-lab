#!/bin/bash
set -eu
for b in B C;do
 (
 for a in P T; do bash package-arm.sh "$1" "$b" "$a"; done
 for a in T P; do bash package-probe.sh "$1" "$b" "$a"; done
 ) & ids+=("$!")
done
for p in "${ids[@]}";do wait "$p";done
