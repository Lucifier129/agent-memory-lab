// Native timer, experiment scheduling and table I/O. Timed work is in model.lade.
import * as m from './out/model.ts'
import {kernel as k} from './adapter.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const timing=['n\tseed\tcase\tmode\tcycle\tundo\tchecked\tedges\tns']
const setup=['n\tseed\tcycle\tindex_ns']
const orders=['FKD','KDF','DFK','DKF','KFD','FDK']
function run(n,seed,rounds,save){
 const g=m.build(k,n,seed)
 const c=m.empty(k,g)
 m.rebuild(k,g,c)
 const old=k.text(c.cells.at(-1))
 const scenarios=m.scenarios(g)
 for(let r=0;r<rounds;r++){
   c.children.length=0;c.seen.length=0
   const start=k.now(); m.indexGraph(g,c); const cost=k.now()-start
   if(save)setup.push([n,seed,r,cost].join('\t'))
   for(let j=0;j<scenarios.length;j++){
     const change=scenarios[(j+r+seed)%scenarios.length]
     let ref
     for(const arm of orders[(j+r+seed)%orders.length]){
       for(const undo of [false,true]){
         const t=m.apply(k,g,c,arm,change,undo)
         if(save)timing.push([n,seed,change.name,arm,r,+undo,t.checked,t.visitedEdges,t.elapsed].join('\t'))
         const obs=k.text(c.cells.at(-1))
         if(undo)assert.equal(obs,old)
         else if(ref===undefined)ref=obs
         else assert.equal(obs,ref)
       }
     }
   }
 }
}
run(8192,131,3,false)
for(const s of m.seeds())for(const n of m.sizes())run(n,s,6,true)
writeFileSync('results/timing.tsv',timing.join('\n')+'\n')
writeFileSync('results/setup.tsv',setup.join('\n')+'\n')
console.log('timing records',timing.length-1)
