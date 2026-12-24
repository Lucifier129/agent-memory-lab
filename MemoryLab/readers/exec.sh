#!/bin/bash
set -eu
dir=$1; key=$2; perm=read-only; effort=low
if [ "$key" = author ]; then perm=workspace-write; effort=medium; fi
cd "$dir/$key"
node -p 'Date.now()' > "$dir/$key.start"
codex exec --no-subagents --no-read-memories --web-search disabled --skip-git-repo-check --ephemeral --effort "$effort" -s "$perm" -C "$PWD" --json -o "$dir/$key.last" - < "$dir/$key.prompt" > "$dir/$key.log" 2> "$dir/$key.err"
node -p 'Date.now()' > "$dir/$key.end"
