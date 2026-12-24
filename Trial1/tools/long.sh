#!/bin/bash
set -eu
a=$1; job=$2; g=${job:0:1}; r=${job:1:1}
bash "$a/tools/prepare.sh" "$a" "$g$r" 
cp -R "$g$r" "$job"
{
cat "$a/eval/longReader.txt"
case "$g" in C|T|V|P)
cp "$a/eval/long.tsv" "$job/writes.tsv"
echo '还必须在当前目录调用一次 node run-checks.mjs 运行本组知识库工具，读取本次试算结果。' ;;
esac
if [ "$r" = 1 ]; then cat "$a/eval/long.tsv"
else tail -r "$a/eval/long.tsv"; fi
} > "$job.prompt"
