// Diagnostic after inspecting the metric. Once the last paid window ends,
// either rerun its learner on each growing prefix or repeat the final report.
// No score feedback, no extra LM calls, no new parameter selection.
import {J,read,put,stream,json,python,sha} from './io.mjs'
import {execFileSync} from 'node:child_process'
import {rows} from './out/input.mjs'
import {curves} from './out/cache.mjs'
import {mean} from './out/cost.mjs'
import assert from 'node:assert/strict'
const tests=[],runs=[]
for(let i=0;i<5;i++){
 const seq=stream(i),prefixes=seq.map((_,j)=>rows(seq.slice(0,j+1).map(x=>x.prompt)))
 for(const arm of 'AB'){
  const hist=[]
  for(let k=1;k<=5;k++){
   const id=i+(k===1?'S':arm)+(k-1),r=json('runs/'+id+'.json')
   hist.push(...r.outputs.map((x,j)=>j===0&&r.duration>90000?null:x))
   if(k===1&&arm==='B')continue
   const batch=prefixes.slice(hist.length)
   const pred=r.error?[]:JSON.parse(execFileSync(process.execPath,[process.cwd()+'/host/execute.mjs',String(hist.length+1)],{cwd:J+'/audit/'+id,input:JSON.stringify(batch),encoding:'utf8',timeout:60000}))
   const full=batch.map((_,j)=>pred[j]||{transmitters:[]})
   for(const tail of [full,batch.map(()=>hist.at(-1))])tests.push(JSON.stringify([i,hist.concat(tail)]))
   runs.push({i,arm,k,diff:mean(full.map(x=>+(JSON.stringify(x)!==JSON.stringify(hist.at(-1)))))})
  }
 }
}
const v=python(['host/bulk.py'],tests.join('\n')+'\n').trim().split('\n').map(JSON.parse)
const refs=read('results/scores.tsv').trim().split('\n').slice(1).map(x=>x.split('\t'))
for(const [j,r] of runs.entries()){
 const a=v[j*2],b=v[j*2+1],p=r.k*15
 assert.equal(a.prompts,sha(stream(r.i).map(x=>x.prompt).join('')))
 assert.equal(a.prompts,b.prompts)
 assert.deepEqual(a.rewards.slice(0,p),b.rewards.slice(0,p))
 for(const [phase,i,arm,k,score] of refs)if(+i===r.i&&arm===r.arm&&+k===r.k)assert.equal(+score,a.score)
 Object.assign(r,{script:mean(a.rewards.slice(p)),cache:mean(b.rewards.slice(p)),allScript:a.score,allCache:b.score})
}
put('results/cache.tsv',curves(runs,read('results/selected.txt').trim()).join('\n')+'\n')
const fixed=runs.map((r,j)=>{
 const offset=15*r.k
 const a=v[2*j],b=v[2*j+1]
 return {...r,script:mean(a.rewards.slice(offset,offset+15)),cache:mean(b.rewards.slice(offset,offset+15))}
})
put('results/next15.tsv',curves(fixed,read('results/selected.txt').trim()).map(row=>row.split('\t').slice(0,8).join('\t')).join('\n')+'\n')
