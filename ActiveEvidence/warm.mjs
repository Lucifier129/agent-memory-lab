import fs from 'node:fs'
import assert from 'node:assert/strict'
import {json,read,put,raw,task} from './data.mjs'
import {load,message,memory} from './collect.mjs'
import {recall} from './out/policies/recall.ts'
import {record,resume,support} from './out/memory.mjs'
import {add} from './out/state.mjs'
export function replay(t,r,h=[]){
 const known=recall(t.book,t.card.name,t.card.ids,h)
 const sources=support(t,known,h)
 let s=resume(t.card,known)
 const left=s.values.length
 const passage=raw(t.book).split('\n')
 for(const {how,...e} of r.evidence){
  assert.equal(e.quote,passage.find(l=>l.startsWith(e.id+' ')))
  s=add(t.card,s,e.j,e.quote)
  assert.deepEqual(e,s.log.at(-1))
 }
 const ok=r.answer===t.truth&&r.answer===s.answer
 return {s,known,ok,sources,left}
}
export function prior(i,l){
 let h=[]
 for(let j=11;j<i;j++){
  const id=j<13?'q'+j+'-6':'w'+j
  if(j%2!==i%2)continue
  const r=load(id),t=task(j,l),{s,ok}=replay(t,r,h)
  if(ok)h=h.concat(record(t,s,'both'))
 }
 return h
}
export const warmMessage=()=>message('6')+'\n'+read('warm.txt')
if(process.argv[1].endsWith('/warm.mjs')){
 const [op,d,ii,l]=process.argv.slice(2),i=+ii,id='w'+i,w=d+'/work/',t=task(i,l),h=prior(i,l)
 const known=recall(t.book,t.card.name,t.card.ids,h)
 support(t,known,h)
 if(op==='prep'){
  put(d+'/prompt',warmMessage())
  put(w+'memory.mjs',read('out/memory.mjs'));put(w+'known.json',JSON.stringify(known))
  put(w+'lab',read('lab').replace('let s=start(card)',"let s=require('./memory.mjs').resume(card,JSON.parse(read('known.json')))"))
 }else{
  const log=read(d+'/log').trim().split('\n').map(JSON.parse);assert.equal(log.at(-1).type,'turn.completed')
  const items=log.filter(x=>x.type==='item.completed').map(x=>x.item)
  const answer=read(d+'/last').trim()
  assert.equal(answer,items.filter(x=>x.type==='agent_message').at(-1).text.trim())
  assert.deepEqual(t.card,json(w+'card.json'));assert.deepEqual(known,json(w+'known.json'));assert.equal(read(d+'/book.txt'),raw(t.book))
  const r={id,i,arm:'W',leaf:l,prompt:read(d+'/prompt'),initial:memory(i,'6'),policy:read(w+'policy.lade'),method:read(w+'method.txt'),answer,known,events:items.filter(e=>['command_execution','file_change'].includes(e.type)),usage:log.at(-1).usage,start:+read(d+'/start'),end:+read(d+'/end'),evidence:fs.existsSync(w+'evidence.jsonl')?read(w+'evidence.jsonl').trim().split('\n').map(JSON.parse):[]}
  console.log(id,replay(t,r,h).ok,r.evidence.length,r.usage.output_tokens)
  put('runs/'+id+'.json',JSON.stringify(r,null,2)+'\n')
 }
}
