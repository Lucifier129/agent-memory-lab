import {read,put,json,sha} from './io.mjs'
import {dbStats} from './out/sqlstats.mjs'
import assert from 'node:assert/strict'
const sessions=[],actions=[],n=+(process.argv[2]||4)
for(let k=0;k<n;k++)for(const arm of k?'AB':'S'){
 const r=json('runs-db/'+arm+k+'.json')
 assert.equal(r.root.prompt,read('db/instruction')+'\n'+read('host/lade.txt'))
 assert.equal(r.k,k);assert.equal(r.a,arm)
 if(k){
  const prior=Array.from({length:k},(_,j)=>json('runs-db/'+(j?arm:'S')+j+'.json'))
  const history=prior.flatMap(x=>x.events).map(e=>JSON.stringify({action:e.op,statement:e.value,feedback:e.result.feedback,next:e.result.next})).join('\n')+'\n'
  const files={'history.jsonl':sha(history)}
  for(const [p,s] of Object.entries(prior.at(-1).files))if(arm==='B'||p==='notes.md')files[p]=sha(s)
  assert.deepEqual(r.inputs,files)
 }
 const u=r.root.usage,v=r.leaf?.usage
 const templates=o=>Object.keys(o).filter(x=>x.endsWith('.sql')).length
 sessions.push({arm,k,templatesIn:templates(r.inputs),templatesOut:templates(r.files),output:u.output_tokens+(v?.output_tokens||0),input:u.input_tokens+(v?.input_tokens||0),cached:u.cached_input_tokens+(v?.cached_input_tokens||0),suboutput:v?.output_tokens||0,calls:v?2:1,wall:r.root.end-r.root.start,official:r.events.at(-1).result.total??-1})
 for(const e of r.events)actions.push({arm,k,done:e.result.complete,reward:e.result.score||0,ok:!!e.result.ok,regret:e.result.regret||0,queries:e.result.queries||0,used:!!e.file,persistent:!!e.unchanged,late:e.timeout})
}
const t=dbStats(sessions,actions,n).join('\n')+'\n'
if(n===4)put('results/db.tsv',t)
console.log(t)
