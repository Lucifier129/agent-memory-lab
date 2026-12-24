#!/bin/bash
set -eu
node database.mjs check
node database.mjs live S 0
for k in 1 2 3;do
 if [[ "$k" == 1 ]];then
  while [[ ! -s "${CL:-$J/slice}/data/database_exploration/products_drifted.db" ]];do sleep 4;done
 fi
 node database.mjs live A "$k" &
 p=$!
 node database.mjs live B "$k"
 wait "$p"
done
node database.mjs verify
