#!/bin/bash
set -eu
d=$1
for i in 5 6;do
 node collect.mjs "$d"
 read -r n leaf <<< "$(node rank.mjs)"
 if (( n>=i ));then continue;fi
 test "$n" -eq "$((i-1))"
 if ((i==5));then p='T P';q='P T';else p='P T';q='T P';fi
 bash batch.sh "$d" B "$i" "$leaf" $p & pid=$!
 bash batch.sh "$d" C "$i" "$leaf" $q
 wait "$pid"
done
node collect.mjs "$d"
read -r n leaf <<< "$(node rank.mjs)"
test "$n" -eq 6
echo "Frozen choice $leaf"
for b in B C;do
 (
 for i in 7 8 9 10 11;do
   if ((i==11));then leaf=mix;fi
   arms='T P'
   if [[ $b = B && $((i%2)) = 1 || $b = C && $((i%2)) = 0 ]];then arms='P T';fi
   bash batch.sh "$d" "$b" "$i" "$leaf" $arms
 done
 ) & later+=("$!")
 (
 for i in 7 8 9 10 11;do
   if ((i==11));then leaf=mix;fi
   bash batch.sh "$d" "$b" "$i" "$leaf" F
   if (( i==7 || i==10 ));then
     while ! test -f "$d/$b$((i-1))P/ready";do sleep 2; done
     bash batch.sh "$d" "$b" "$i" "$leaf" D
   fi
 done
 ) & later+=("$!")
done
for p in "${later[@]}";do wait "$p";done
node collect.mjs "$d"
