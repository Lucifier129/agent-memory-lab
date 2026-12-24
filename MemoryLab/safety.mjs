import {kernel as k,lockIndex} from './adapter.mjs'
import {stream,fault} from './out/safety.ts'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const lock=c=>{lockIndex(c);assert.throws(()=>c.children[0].pop(),TypeError);assert.throws(()=>{c.children=[]},TypeError)}
const rows=['mode\tn\tseed\tturn\tundo\tchecks\tdependent\twrong\tmissed\tjoint']
const faults=['n\tseed\tattack\tindex_valid\tchecks\tmissed\twrong\tjoint']
for(const [n,s] of [[8192,21851],[16384,26123],[65536,22109]]){
  for(const f of ['clean','missing','wrong','right','duplicate','loop','unchecked'])faults.push(fault(k,n,s,f,lock))
  let first
  for(const m of 'FKD'){
    const data=stream(k,m,n,s,lock)
    const outcomes=data.map(x=>x.split('\t').at(-1))
    if(first)assert.deepEqual(first,outcomes)
    first=outcomes
    rows.push(...data)
  }
}
writeFileSync('results/safety.tsv',rows.join('\n')+'\n')
writeFileSync('results/faults.tsv',faults.join('\n')+'\n')
console.log(rows.length-1,faults.length-1)
