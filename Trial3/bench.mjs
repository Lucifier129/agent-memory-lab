import {kernel as k} from './adapter.mjs'
import * as t from './out/trial.ts'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const rows=['n\tseed\trep\tmode\ttask\trepeat\telapsed_ns\tchecksum']
const run=(n,seed,rounds,save)=>{
 const c=t.make(k,seed,n)
 const inputs=t.choices(c.end).map(a=>t.encode(k,a))
 const live={I:t.fold(k,false,c.ops,n),P:t.fold(k,true,c.ops,n),R:null}
 for(const m of ['I','P'])assert.equal(k.show(live[m]),t.expected(c.end))
 for(let r=0;r<rounds;r++) for (const task of ['append','restore']){
  for(const mode of t.order(r+seed)){
   const a=t.measure(k,mode,task,c,live[mode],inputs,t.repetitions(n,mode,task))
   assert(a.checksum>0)
   if(save)rows.push([n,seed,r,mode,task,a.count,a.nanos,a.checksum].join('\t'))
  }
 }
}
run(1024,57,12,false)
for(const seed of t.seeds()) for(const n of t.lengths()) run(n,seed,9,true)
writeFileSync('results/timing.tsv',rows.join('\n')+'\n')
console.log(rows.length-1,'timed batches')
