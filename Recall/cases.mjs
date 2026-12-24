import fs from 'node:fs'
import {isDeepStrictEqual as eq} from 'node:util'
import assert from 'node:assert/strict'
import {read,put,tsv,get,prep,rules} from './io.mjs'
import {justify} from './out/receipt.mjs'
import {gold,generate,reward} from './out/oracle.mjs'
import {tree,select} from './out/uct.mjs'
export const leaves=['small local','large broad','small broad','large local']
export const confirmation=[11,12,13,14,15,16,21,22,23,24,25,26],repeat=[31,32,33,34]
export const lines=p=>read(p).trim().split('\n')
export function card(i,l,a){
 const b=i<10?'A':i%2?'B':'C',v=i<10?1:i<20?2:3
 const turns=lines('books/'+b+'.tsv'),jobs=generate(i,l,turns.length),base=a==='F'?'M'+(v-1):a+v
 return {i,v,b,turns,jobs,base}
}
export function grade(i,l,a){
 const r=get('q'+i+a),{v,b,base,turns,jobs}=card(i,l,a)
 assert.equal(r.v,v);assert.equal(r.b,b);assert.equal(r.base,base);assert.equal(r.jobs,jobs.join('\n')+'\n');assert.equal(r.arm,a)
 assert.equal(r.prompt,read('rules/format.txt')+'\n'+read('lade.txt')+'\n'+read('rules/reader.txt'))
 assert.ok(r.start>=get(base).end)
 let got=[];try{got=JSON.parse(r['evidence.json'])}catch{}
 const now=justify(turns,jobs,gold(turns,jobs,v)),old=justify(turns,jobs,gold(turns,jobs,Math.max(1,v-1)))
 const rows=now.map((x,j)=>({ok:+eq(x,got?.[j]),changed:+!eq(x,old[j]),stale:+(!eq(x,old[j])&&eq(old[j],got?.[j])),pairs:x.refs.length/2}))
 return {r,rows,ok:eq(got,now),out:r.usage.output_tokens,now}
}
export function route(){
 const rolls=[],paths=['i\tleaf\tMok\tTok\tMout\tTout\treward\tnext'],nodes=['after\tnode\tn\tmean\tucb\tchoice']
 for(let i=1;i<=6;i++){
  if(!['M','T'].every(a=>fs.existsSync('runs/q'+i+a+'.json')))break
  const leaf=select(rolls,leaves),m=grade(i,leaf,'M'),t=grade(i,leaf,'T')
  const s=reward(leaf,m.out,t.out,m.ok,t.ok)
  rolls.push({leaf,reward:s})
  paths.push([i,leaf,m.ok,t.ok,m.out,t.out,s,select(rolls,leaves)].join('\t'))
  if(i>=4)nodes.push(...tree(rolls,leaves))
 }
 tsv('allocation',paths);tsv('tree',nodes)
 return [rolls.length,select(rolls,leaves)]
}
if(process.argv[1]?.endsWith('/cases.mjs')){
 const [op,d,n,a,l]=process.argv.slice(2)
 if(op==='route')console.log(route()[1])
 if(op==='leaf')console.log(leaves[+d-1])
 if(op==='prep'){
  const {v,b,jobs,base}=card(+n,l,a)
  prep(d,b,v,jobs.join('\n')+'\n',a,'reader',base)
 }
}
