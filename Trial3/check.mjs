import {kernel as k} from './adapter.mjs'
import {checks,allPrefixes} from './out/check.ts'
import {writeFileSync} from 'node:fs'
for(const [name,run] of [['reliability',checks],['prefixes',allPrefixes]]){
  const rows=run(k)
  writeFileSync('results/'+name+'.tsv',rows.join('\n')+'\n')
  console.log(rows[0],rows.length-1)
}
