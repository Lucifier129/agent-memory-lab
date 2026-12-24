import {read,put,raw,task,leaves,save,json} from './data.mjs'
import {start,add} from './out/state.mjs'
import {simulate,reward} from './out/control.mjs'
import {select,tree} from './out/uct.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
export const load=id=>json('runs/'+id+'.json')
export function validate(t,r){
 const src=raw(t.book).split('\n')
 let s=start(t.card)
 for(const {how,...e} of r.evidence){
   assert.equal(e.quote,src.find(l=>l.startsWith(e.id+' ')))
   s=add(t.card,s,e.j,e.quote)
   assert.deepEqual(e,s.log.at(-1))
 }
 return r.answer===s.answer&&r.answer===t.truth
}
export function route(){
 const rolls=[],rs=['id\tleaf\tworlds\tsequential\tagent\tcorrect\treward\tnext'],tr=['after\tnode\tn\tmean\tucb\tchoice']
 for(let i=1;i<=6;i++){
  if(!fs.existsSync('runs/train'+i+'.json'))break
  const r=load('train'+i),l=select(rolls,leaves);assert.equal(r.leaf,l)
  const t=task(i,l),base=simulate(t,raw('A'),'first'),n=r.evidence.length,ok=validate(t,r)
  const roll=reward(t,base,n,ok);rolls.push(roll)
  rs.push([i,l,start(t.card).values.length,base,n,ok,roll.reward,select(rolls,leaves)].join('\t'))
  if(i>=4)tr.push(...tree(rolls,leaves))
 }
 save('rollouts',rs);save('tree',tr);return select(rolls,leaves)
}
export function memory(i,a){
 const v=a==='train'?i-1:a==='T'?6:+a
 return {policy:v===0||a==='T'?read('src/policy.lade'):load('train'+v).policy,method:v===0?'':load('train'+v).method}
}
export function message(a){return read('common.txt')+'\n'+read(a==='train'?'builder.txt':'reader.txt')}
if(process.argv[1]?.endsWith('/collect.mjs')){
const [op,d,id,ii,a,l]=process.argv.slice(2)
if(op==='route')console.log(route())
else{
 const i=+ii,t=task(i,l),w=d+'/work/',old=memory(i,a)
 if(op==='prep'){
  fs.mkdirSync(w,{recursive:true})
  put(d+'/prompt',message(a));put(d+'/book.txt',raw(t.book));put(w+'card.json',JSON.stringify(t.card))
  put(w+'policy.lade',old.policy);put(w+'method.txt',old.method)
  for(const [p,q] of [['lab','lab'],['out/state.mjs','state.mjs'],[process.env.ROOT+'/packages/lang/bin/ladec-native','ladec']])fs.copyFileSync(p,w+q)
 }else if(op==='save'){
  const log=read(d+'/log').trim().split('\n').map(JSON.parse)
  assert.equal(log.at(-1).type,'turn.completed',id)
  const items=log.filter(e=>e.type==='item.completed').map(e=>e.item)
  const answer=read(d+'/last').trim()
  assert.equal(answer,items.filter(x=>x.type==='agent_message').at(-1).text.trim())
  assert.deepEqual(t.card,json(w+'card.json'));assert.equal(read(d+'/book.txt'),raw(t.book))
  assert.equal(read(w+'lab'),read('lab'));assert.equal(read(w+'state.mjs'),read('out/state.mjs'))
  const r={id,i,arm:a,leaf:l,prompt:read(d+'/prompt'),initial:old,policy:read(w+'policy.lade'),method:read(w+'method.txt'),answer,events:items.filter(e=>['command_execution','file_change'].includes(e.type)),usage:log.at(-1).usage,start:+read(d+'/start'),end:+read(d+'/end'),evidence:fs.existsSync(w+'evidence.jsonl')?read(w+'evidence.jsonl').trim().split('\n').map(JSON.parse):[]}
  console.log(id,validate(t,r),r.evidence.length,r.usage.output_tokens)
  put('runs/'+id+'.json',JSON.stringify(r,null,2)+'\n')
  if(a==='train')put('snapshots/v'+i+'.lade',r.policy)
 }
}}
