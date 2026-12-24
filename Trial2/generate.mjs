import {sample} from './out/sample.ts'
import {judge} from './out/chain.ts'
import {materialize} from './out/bridge.ts'
import {writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const all=new Set()
for(let i=1;i<=16;i++){
 const q=sample(i)
 for (const row of q){
   const stem=row.split('\t').slice(1,3).join(' ')
   assert(!all.has(stem)); all.add(stem)
   assert.equal(materialize(row).summary.includes('前綴庫存通過=false'),judge(row)==='X')
 }
 writeFileSync('eval/'+i+'.tsv',q.join('\n')+'\n')
 writeFileSync('eval/'+i+'.key',q.map(r=>r.split('\t')[0]+' '+judge(r)).join('\n')+'\n')
}
