import {execFileSync} from 'node:child_process'
import {read,put,stream,json,J,python} from './io.mjs'
import {rows} from './out/input.mjs'
import {breakdown} from './out/refresh.mjs'
import {mean} from './out/cost.mjs'
import assert from 'node:assert/strict'
const tests=[],cases=[],noDelay=[]
for(let i=0;i<5;i++){
 const seq=stream(i)
 const prefixes=seq.map((_,j)=>rows(seq.slice(0,j+1).map(x=>x.prompt)))
 for(const a of 'AB'){
  const past=[],current=[],timed=[]
  for(let k=0;k<3;k++){
   const id=i+(k?a:'S')+k,r=json('runs/'+id+'.json')
   let z=[]
   if(!r.error)z=JSON.parse(execFileSync(process.execPath,[process.cwd()+'/host/execute.mjs',String(15*k+1)],{cwd:J+'/audit/'+id,input:JSON.stringify(prefixes.slice(k*15,k===2?90:k*15+30)),encoding:'utf8',timeout:8000}))
   const predictions=Array.from({length:k===2?60:30},(_,j)=>z[j]||{transmitters:[]})
   if(!k)past.push(...predictions.slice(0,15))
   if(k<2)past.push(...predictions.slice(15));else past.push(...predictions.slice(15))
   current.push(...predictions.slice(0,k===2?60:15))
   timed.push(...r.outputs.map((obs,j)=>j===0&&r.duration>90000?null:obs))
   if(k===2)timed.push(...predictions.slice(15));if(k)cases.push({i,arm:a,k,same:r.same,cost:r.root.usage.output_tokens+(r.leaf?.usage.output_tokens||0)})
  }
  for(const xs of [past,current,timed])tests.push(JSON.stringify([i,xs]))
 }
}
const scores=python(['host/bulk.py'],tests.join('\n')+'\n').trim().split('\n').map(JSON.parse)
const refs=read('subset/scores.tsv').trim().split('\n').filter(s=>s.startsWith('primary')).map(x=>Number(x.split('\t')[4]))
for(let j=0;j<10;j++){
 assert.equal(refs[j],scores[3*j+2].score)
 noDelay.push([Math.floor(j/2),j%2?'B':'A',refs[j],scores[3*j+1].score,scores[j*3].score].join('\t'))
 for(let k=1;k<3;k++){
  const r=cases[2*j+k-1]
  for(const [offset,name] of ['prior','current','reported'].entries())r[name]=scores[3*j+offset].rewards.slice(k*15,(k+1)*15)
  if(r.same)assert.deepEqual(r.prior,r.current)
 }
}
put('subset/changes.tsv',breakdown(cases).join('\n')+'\n')
put('subset/latency.tsv',['i\tarm\tdeadline\tnoDeadline\tdelayedUpdate',...noDelay].join('\n')+'\n')
