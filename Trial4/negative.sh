#!/bin/bash
set -eu
root=${ROOT:-$PWD}
cd "$(dirname "$0")"
for f in negative/*.agda; do
  file=results/$(basename "$f" .agda).txt
  if "$root/.tools/agda-2.9.0/agda" --no-libraries -i src -i negative "$f" > "$file" 2>&1; then
    echo "Unexpected success $f"; exit 1
  fi
  grep -F 'UnequalTerms' "$file" >/dev/null || { cat "$file"; exit 1; }
  sed -i '' "s|$PWD/||g" "$file"
done
