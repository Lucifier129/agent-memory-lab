import {readFileSync,writeFileSync} from 'node:fs'
import {timing,indexStats} from './out/stats.ts'
const lines=f=>readFileSync('results/'+f+'.tsv','utf8').trimEnd().split('\n').slice(1)
writeFileSync('results/summary.tsv',timing(lines('timing')).join('\n')+'\n')
writeFileSync('results/index.tsv',indexStats(lines('setup')).join('\n')+'\n')
writeFileSync('results/repeated-summary.tsv',timing(lines('consecutive')).join('\n')+'\n')
import {sessionStats} from './out/stats.ts'
writeFileSync('results/session-summary.tsv',sessionStats(lines('sequence'),lines('stream')).join('\n')+'\n')
