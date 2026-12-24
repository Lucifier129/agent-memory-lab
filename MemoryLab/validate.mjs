import {readFileSync,writeFileSync} from 'node:fs'
import {facts,at} from './out/roles.ts'
import {batch,rendered,Request} from './out/reader.ts'
import {longer} from './out/extension.ts'
import {evaluate} from './out/grade.ts'
import assert from 'node:assert/strict'
const rows=['seed\tversions\tchecked\tresetEvents']
for(const seed of [51,56,151,156]){
 const g=(seed>100?longer:batch)(seed)
 let checked=0
 for(let v=0;v<=g.history.length;v++){
   const tasks=facts().map(f=>Request({name:f.id,id:f.id,atV:v}))
   const seq=rendered('C',g.history,tasks,'').split('\n').slice(2)
   const qa=seq.map(row=>{const [id,cutoff,name,ref]=row.split(' ');return [id,name,ref].join(' ')}).join('\n')
   const result=evaluate({history:g.history,tasks},qa)
   assert.equal(seq.length,15)
   for(const row of result){assert.equal(row.split('\t')[9],'true');checked++}
 }
 rows.push([seed,g.history.length+1,checked,g.history.filter(x=>x.endsWith(' RESET')).length].join('\t'))
}
writeFileSync('results/checkpoint-roles.tsv',rows.join('\n')+'\n')
console.log(rows)
