import {kernel as k} from './adapter.mjs'
import {experiment} from './out/audit.ts'
import {sizes,seeds} from './out/model.ts'
import {writeFileSync} from 'node:fs'
for(const broken of [false,true]){
 const rows=['n\tseed\tcase\tmode\tundo\tchecked\tdependent\tvalue_changes\tmissed\textra\twrong\treused\tdependent_same_value\troot']
 for(const n of sizes())for(const s of seeds())for(const m of broken?['D']:['F','K','D'])rows.push(...experiment(k,n,s,m,broken))
 writeFileSync('results/'+(broken?'broken':'audit')+'.tsv',rows.join('\n')+'\n')
 console.log(rows.length-1,'repairs, broken index:',broken)
}
