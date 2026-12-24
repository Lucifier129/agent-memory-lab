#!/bin/bash
set -eu
a=$1; job=$2; g=${job%?}; r=${job#?}
mkdir -p "$job"
cp "$a/packets/$g.txt" "$job/memory.txt"
{
cat "$a/eval/reader.txt"
case "$g" in C|T|V|P)
mkdir -p "$job/out"
cp prep/out/{book,bridge}.ts "$job/out/"
ln -sf book.ts "$job/out/book.js"
cp "$a/tools/run-checks.mjs" "$job/"
cp "$a/eval/writes.tsv" "$job/"
if [ "$g" != C ]; then cp "$a/build/Form.lean" "$job/"; ln -sf "$ROOT/.tools/lean-4.36.0/bin/lean" "$job/lean"; fi
echo "$g" > "$job/layer"
echo '还必须在当前目录调用一次 node run-checks.mjs 运行本组知识库工具，读取本次试算结果。它不判断文本真伪。' ;;
esac
if [ "$r" = 1 ]; then cat "$a/eval/questions.tsv" "$a/eval/policy.txt" "$a/eval/writes.tsv"
else tail -r "$a/eval/questions.tsv"; cat "$a/eval/policy.txt"; tail -r "$a/eval/writes.tsv"; fi
} > "$job.prompt"
