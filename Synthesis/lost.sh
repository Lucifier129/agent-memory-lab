#!/bin/bash
set -eu
for i in 11 12 13 14 15 16;do bash mbatch.sh "$1" "$i" "two rich" TDP;done
