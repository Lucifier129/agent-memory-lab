#!/bin/bash
set -eu
idx=$1
node run.mjs "$idx" S 0 0
if ((idx%2==0));then arms=(A B);else arms=(B A);fi
for k in 1 2 3 4 5;do
 node run.mjs "$idx" "${arms[$((k%2))]}" "$k" "$k"
 node run.mjs "$idx" "${arms[$(((1+k)%2))]}" "$k" "$k"
done
