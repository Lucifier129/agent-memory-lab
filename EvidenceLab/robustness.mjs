import {open} from './io.mjs'
import {stress} from './out/stress.ts'
import fs from 'node:fs'
const data=['book\tdepth\tseed\tid\toldPath\tlivePath\tnaive\texpected\tguarded\treuseOld\tnaiveWrong\tnaiveFalseClaim\tdeletedQuote\tdeletedContext']
for (const b of ['B','C']){
  const {wiki,source}=await open(b)
  data.push(...stress(b,wiki,source,b==='B'?54001:71001))
}
fs.writeFileSync('results/robustness.tsv',data.join('\n')+'\n')
