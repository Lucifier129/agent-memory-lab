import {contrast} from './out/aggregate.ts'
import {readFileSync,writeFileSync} from 'node:fs'
const rows=readFileSync('totals.tsv','utf8').trimEnd().split('\n')
const t=['stage\tmetric\tother\tC\tC_percent_change',...contrast(rows,'1'),...contrast(rows,'2')].join('\n')+'\n'
writeFileSync('contrast.tsv',t)
console.log(t)
