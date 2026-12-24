#!/bin/bash
set -eu
d=$1
choice=$(awk -F'\t' '$1==6{print $6;exit}' results/ucb.tsv)
test -n "$choice"
test "$choice" = "$(node rank.mjs | cut -d" " -f2-)"
for b in B C;do
 (
 for i in 9 10;do
  states='P0 T3 P6 T6 P3'
  if [[ $b = B && $i = 10 || $b = C && $i = 9 ]];then states='P3 T6 P6 T3 P0';fi
  for state in $states; do
    a=${state:0:1}; k=${state:1}
    scratch="$d/forks/$b$i$state"
    if test -f "$scratch/$b$i$a/ready"; then continue;fi
    mkdir -p "$scratch/$b$((i-1))$a"
    from="books/$b/mem"
    if [[ $k != 0 ]];then from="$d/$b$k$a/saved";fi
    cp -R "$from" "$scratch/$b$((i-1))$a/saved"
    bash stage.sh "$scratch" "$b" "$i" "$a" "$choice"
  done
 done
 ) & ids+=("$!")
done
for pid in "${ids[@]}";do wait "$pid";done
