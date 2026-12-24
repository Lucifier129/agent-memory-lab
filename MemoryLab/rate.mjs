import {assess} from './out/rating.ts'
import {readFileSync,writeFileSync} from 'node:fs'
const name=process.argv[2], file='results/'+name
const data=assess(readFileSync(file+'.tsv','utf8').trimEnd().split('\n').slice(1))
writeFileSync(file+'-rated.tsv',data.join('\n')+'\n')
