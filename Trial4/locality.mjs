// Sensitivity to consecutive edits in the same region. Same work per call
// as bench.mjs, preceded by a matched warm edit/rollback of the same kind.
import * as m from './out/model.ts'
import {kernel as k} from './adapter.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const rows=['n\tseed\tcase\tmode\tcycle\tundo\tchecked\tedges\tns']
function run(n,s,save){
 const g=m.build(k,n,s)
 const c=m.empty(k,g)
 m.indexGraph(g,c)
 m.rebuild(k,g,c)
 const old=k.text(c.cells.at(-1))
 for(const change of m.scenarios(g)){
   for(let r=0;r<6;r++){
    for(const arm of ['FKD','KDF','DFK','DKF','KFD','FDK'][r]){
     for(const record of [false,true]){
      for(const undo of [false,true]){
       const t=m.apply(k,g,c,arm,change,undo)
       if(save&&record)rows.push([n,s,change.name,arm,r,+undo,t.checked,t.visitedEdges,t.elapsed].join('\t'))
      }
      assert.equal(k.text(c.cells.at(-1)),old)
     }
    }
   }
 }
}
run(8192,131,false)
for(const s of m.seeds())for(const n of m.sizes())run(n,s,true)
writeFileSync('results/consecutive.tsv',rows.join('\n')+'\n')
console.log(rows.length-1,'repeat timings')
