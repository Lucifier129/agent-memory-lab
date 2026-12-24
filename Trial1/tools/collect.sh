#!/bin/bash
set -eu
echo $'job\tstart_unix\tseconds\tinput_tokens\tcached_tokens\toutput_tokens\tcommands' > "$A/results/usage.tsv"
for f in *.end; do
  j=${f%.end}
  case "$j" in code|wiki|index|formal) cp "$j.last" "$A/build/$j.last.txt" ;; 
  *) cp "$j.last" "$A/results/raw/$j.txt"; cp "$j.prompt" "$A/results/raw/$j.prompt"
     jq -rc 'select(.type=="item.completed" and .item.type=="command_execution") | [.item.command, .item.exit_code, (.item.aggregated_output|length)] | @tsv' "$j.log" > "$A/results/raw/$j.calls.tsv"
     jq -rc 'select(.type=="item.completed" and .item.type=="command_execution" and (.item.command|contains("node run-checks.mjs")))|.item.aggregated_output' "$j.log" > "$A/results/raw/$j.execution"
     if [ ! -s "$A/results/raw/$j.execution" ]; then rm "$A/results/raw/$j.execution"; fi ;; esac
  start=$(cat "$j.start"); end=$(cat "$j.end")
  jq -rs --arg job "$j" --arg time "$start" --arg sec "$((end-start))" '([.[]|select(.type=="turn.completed")][0].usage) as $u|[$job,$time,$sec,$u.input_tokens,$u.cached_input_tokens,$u.output_tokens,([.[]|select(.type=="item.completed" and .item.type=="command_execution")]|length)] | @tsv' "$j.log" >> "$A/results/usage.tsv"
done
