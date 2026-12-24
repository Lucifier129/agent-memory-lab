import {stress} from './out/stress.ts'
import {writeFileSync} from 'node:fs'
const rows=stress()
for (const [field,file] of [['line','long.tsv'],['key','keyL.tsv']]) writeFileSync(process.argv[2]+'/'+file, rows.map(x=>x[field]).join('\n')+'\n')
