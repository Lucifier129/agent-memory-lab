import assert from 'node:assert/strict'
import {task,raw,put,save,read} from './data.mjs'
import {route} from './collect.mjs'
import {survey} from './query.mjs'
const leaf=route(),sample={B:[],C:[]},rows=['book\tcard\tmode\tstart\tqueries\tanswer']
for(const b of ['B','C']){
 let h=[]
 const lines=raw(b).split('\n')
 for(const i of b==='B'?[11,13,15,17]:[12,14,16,18]){
  const t=task(i,leaf)
  sample[b].push({i,card:t.card})
  const source=id=>lines.find(x=>x.startsWith(id+' '))
  const fresh=await survey(b,t.card,[],source)
  const edited=await survey(b+'-edited',t.card,h,source)
  assert.deepEqual(edited.queries,fresh.queries)
  const warm=await survey(b,t.card,h,source)
  h=warm.history
  for(const [mode,r] of [['cold',fresh],['warm',warm]]){
   assert.equal(r.answer,t.truth)
   for(const q of r.queries)assert.notEqual(q.refuted[q.j],q.bit)
   rows.push([b,i,mode,r.initial,r.queries.length,r.answer].join('\t'))
  }
 }
}
await assert.rejects(survey('B',sample.B[0].card,[],()=> 'B999 错误块'),/block/)
await assert.rejects(survey('B',{...sample.B[0].card,counts:[{lo:0,hi:1,n:1},{lo:0,hi:1,n:0}]},[],()=>''),/inconsistent evidence/)
put('sample.json',JSON.stringify(sample,null,2)+'\n')
save('api',rows)
