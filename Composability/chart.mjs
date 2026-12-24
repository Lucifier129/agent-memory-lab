import {readFileSync,writeFileSync} from 'node:fs'
import {draw} from './out/chart.ts'
const table=name=>readFileSync('results/'+name+'.tsv','utf8').trim().split('\n').slice(1).map(x=>x.split('\t'))
writeFileSync('results/compare.svg',draw(...['sessions','pairs','costs'].map(table)))
