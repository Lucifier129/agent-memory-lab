#!/bin/bash
set -eu
d=$1
cd "$d/work"
node -p 'Date.now()' > "$d/start"
codex exec --no-subagents --no-read-memories --web-search disabled --skip-git-repo-check --ephemeral --effort low -s workspace-write -C "$PWD" --json -o "$d/last" - < "$d/prompt" > "$d/log" 2> "$d/err"
node -p 'Date.now()' > "$d/end"
