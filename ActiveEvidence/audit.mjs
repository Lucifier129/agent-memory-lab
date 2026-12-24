import {read,put,raw,task,leaves,save,json} from './data.mjs'
import {route,load} from './collect.mjs'
import {recall} from './out/policies/recall.ts'
import {record,resume,support} from './out/memory.mjs'
import {bound,verify} from './out/oracle.mjs'
import {metrics,replay} from './out/replay.mjs'
import {enumerate,observe,original} from './out/index.mjs'
import assert from 'node:assert/strict'
const leaf=route(),labels=['first','balanced','1','2','3','4','5','6'],policies={}
for(let i=1;i<=6;i++){
 assert.equal(read('snapshots/v'+i+'.lade'),load('train'+i).policy)
 policies[i]=(await import('./out/policies/v'+i+'.ts')).choose
}
const lines=['leaf\ti\tbook\tname\tversion\tcache\tinitial\tremaining\tknown\tdirect\tnewReads\tblocks\tanswer']
const bounds=['i\tleaf\tn\tbestMean\tbestWorst\trandomMean\tfirstMean\tbalancedMean\tstates']
const cards=['i\tleaf\tbook\tname\tids\tcounts\ttruth\tworlds']
const sequences=[11,12,13,14,15,16,17,18]
for(let i=1;i<=6;i++){
 const t=task(i,load('train'+i).leaf)
 verify(t,raw('A'))
}
for(const l of leaves){
 let tasks=sequences.map(i=>task(i,l))
 for(const t of tasks){
   cards.push([t.id,l,t.book,t.card.name,t.card.ids.join(','),JSON.stringify(t.card.counts),t.truth,verify(t,raw(t.book))].join('\t'))
   if(l===leaf)bounds.push(bound(t))
 }
 for(const v of labels){
  for(const mode of ['none','raw','facts','both','last','firstCard']){
   let past={}
   for(const t of tasks){
    const prior=past[t.book]??[]
    const sources=mode==='last'?prior.slice(-1):mode==='firstCard'?prior.slice(0,1):mode==='none'?[]:prior
    const h=sources.flat()
    const known=recall(t.book,t.card.name,t.card.ids,h)
    assert.ok(recall(t.book+'-edited',t.card.name,t.card.ids,h).every(x=>x==='?'))
    const s=replay(t,raw(t.book),known,policies[v]??policies[1],v)
    lines.push(metrics(t,mode,v,known,h,s))
    const chunk=record(t,s,mode)
    past[t.book]=prior.concat([chunk])
   }
  }
 }
}
save('bounds',bounds);save('cards',cards);save('replay',lines)
console.log('Verified',cards.length-1,'cards,',lines.length-1,'policy cases,',bounds.length-1,'decision trees.')
