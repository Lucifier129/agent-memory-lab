import {read,put,stream,sha,json,python} from './io.mjs'
import {rows} from './out/input.mjs'
import {restrict,contrast} from './out/support.mjs'
import assert from 'node:assert/strict'
const batches=[],records=[]
for(let i=0;i<5;i++)for(const a of 'AB'){
 const seq=stream(i),xs=[]
 for(let k=0;k<6;k++){
  const r=json('runs/'+i+(k?a:'S')+k+'.json')
  xs.push(...r.outputs.map((x,j)=>j===0&&r.duration>90000?null:x))
 }
 const ys=xs.map((x,j)=>x&&({transmitters:restrict(x.transmitters,rows(seq.slice(0,j+1).map(u=>u.prompt)))}))
 for(const reports of [xs,ys])batches.push(JSON.stringify([i,reports]))
 records.push(xs.map((x,j)=>({i,a,t:j+1,removed:x?x.transmitters.length-ys[j].transmitters.length:0})))
}
const z=python(['host/bulk.py'],batches.join('\n')+'\n').trim().split('\n').map(JSON.parse)
const orig=read('results/scores.tsv').split('\n').filter(s=>s.startsWith('primary')).map(x=>+x.split('\t')[4])
for(const [j,rs] of records.entries()){
 const a=z[2*j],b=z[2*j+1]
 assert.equal(a.score,orig[j]);assert.equal(a.prompts,b.prompts)
 for(const [k,r] of rs.entries())Object.assign(r,{base:a.rewards[k],ablation:b.rewards[k]})
}
put('results/support.tsv',contrast(records.flat()).join('\n')+'\n')
