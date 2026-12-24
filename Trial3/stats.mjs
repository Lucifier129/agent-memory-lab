import {readFileSync,writeFileSync} from 'node:fs'
import {summarize} from './out/stats.ts'
writeFileSync('results/summary.tsv',summarize(readFileSync('results/timing.tsv','utf8').trimEnd().split('\n')).join('\n')+'\n')
