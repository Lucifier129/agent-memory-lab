#!/bin/bash
set -eu
cd "$(dirname "$0")"
job=$1
access=${2:-workspace-write}
effort=${3:-medium}
date +%s > "$job.start"
codex exec --ephemeral --skip-git-repo-check --no-read-memories --no-subagents --web-search disabled -s "$access" --effort "$effort" -C "$PWD/$job" --json -o "$PWD/$job.last" - < "$job.prompt" > "$job.log" 2> "$job.err"
date +%s > "$job.end"
