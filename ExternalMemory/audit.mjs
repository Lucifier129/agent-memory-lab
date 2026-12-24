import {spawn,execFileSync} from 'node:child_process'
import {createInterface} from 'node:readline'
import {once} from 'node:events'
import {J,ROOT,sha,exists,json,save,mkdir,read,put,stream} from './io.mjs'
import {prep} from './run.mjs'
import {rows} from './out/input.mjs'
import {count,included,money,decision,mean} from './out/cost.mjs'
import {pick,weight,choose} from './out/tree.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const bs=spawn(process.env.PY||J+'/env/bin/python',['host/bulk.py'],{env:{...process.env,PYTHONPATH:process.env.CL||J+'/slice',LITELLM_LOCAL_MODEL_COST_MAP:'True'},stdio:['pipe','pipe','inherit']})
const receive=createInterface({input:bs.stdout})[Symbol.asyncIterator]()
async function replay(i,actions){
 bs.stdin.write(JSON.stringify([i,actions])+'\n')
 const {value}=await receive.next()
 const v=JSON.parse(value)
 assert.equal(v.prompts,sha(stream(i).map(x=>x.prompt).join('')))
 return v
}
const tape=new Map(),costs=[]
const id=(i,a,k)=>i+(k?a:'S')+k
const load=(i,a,k)=>json('runs/'+id(i,a,k)+'.json')
const tsv=(p,lines)=>put('results/'+p+'.tsv',lines.join('\n')+'\n')
const table=xs=>[Object.keys(xs[0]).join('\t'),...xs.map(x=>Object.values(x).join('\t'))]
async function assemble(i,a,k){
 const r=load(i,a,k),seq=stream(i),t=k*15+1
 assert.equal(r.id,id(i,a,k));assert.equal(r.t,t)
 const inputs=prep(seq,t)
 if(k){
  const prev=load(i,a,k-1)
  if(a==='B'&&prev.policy)inputs['policy.lade']=prev.policy
  if(prev.notes)inputs['notes.md']=prev.notes
  inputs['reports.jsonl']=Array.from({length:k},(_,j)=>load(i,a,j).outputs).flat().map(x=>JSON.stringify(x)).join('\n')+'\n'
 }
 assert.deepEqual(Object.fromEntries(Object.entries(inputs).map(([p,v])=>[p,sha(v)])),r.inputs)
 assert.equal(r.root.prompt,read('host/prompt')+'\n'+read('host/lade.txt'))
 const u=r.root.usage,v=r.leaf?.usage
 const late=+(r.duration>90000)
 const info={id:r.id,i,a,k,input:u.input_tokens+(v?.input_tokens||0),cached:u.cached_input_tokens+(v?.cached_input_tokens||0),output:u.output_tokens+(v?.output_tokens||0),subout:v?.output_tokens||0,late,same:+r.same,fixed:+!r.policy,errors:+!!r.error,calls:v?2:1,ms:r.duration}
 costs.push(info)
 const d=J+'/audit/'+r.id;mkdir(d)
 let z=[]
 if(!r.error){
  if(r.policy){
   put(d+'/policy.lade',r.policy)
   execFileSync(process.env.COMPILER||J+'/ladec',['policy.lade','--target','ts','--out-dir','out'],{cwd:d,stdio:'pipe'})
  }else put(d+'/fixed.tsv',r.fixed)
  const batches=Array.from({length:90-t+1},(_,j)=>rows(seq.slice(0,t+j).map(x=>x.prompt)))
  z=JSON.parse(execFileSync(process.execPath,[process.cwd()+'/host/execute.mjs',String(t)],{cwd:d,input:JSON.stringify(batches),encoding:'utf8',timeout:9000}))
 }
 const full=Array.from({length:91-t},(_,j)=>z[j]||{transmitters:[]})
 const submitted=full.slice(0,15)
 if(late)submitted[0]={transmitters:[]}
 assert.deepEqual(submitted,r.outputs)
 if(late)full[0]=null
 tape.set(r.id,full)
}
function actions(i,a,cut){
 return Array.from({length:cut},(_,k)=>{
 const full=tape.get(id(i,a,k))
 return k+1===cut?full:full.slice(0,15)
 }).flat()
}
const fee=(i,a,k)=>count(included(costs,a,i,k),'output')
const scor=[],primary=[],detail=[],rolls=[],path=[],hold=[]
async function exercise(i,a,k,phase){
 const reports=actions(i,a,k),result=await replay(i,reports)
 const z={phase,i,a,k,score:result.score,output:fee(i,a,k),inner:mean(result.rewards.filter((_,n)=>n%15!==0)),after:mean(result.rewards.slice(15)),first:mean(result.rewards.slice(0,30)),second:mean(result.rewards.slice(30,60)),third:mean(result.rewards.slice(60))}
 scor.push(z)
 if(phase!=='search')result.rewards.forEach((reward,j)=>detail.push({phase,i,a,k,scan:j+1,reward,late:+(reports[j]===null),count:reports[j]?.transmitters.length??0}))
 return z
}
try{
 const probe=process.argv.includes('--sample')
 for(let i=0;i<(probe?1:5);i++){
  await assemble(i,'S',0)
  if(probe){console.log((await replay(i,actions(i,'A',1))).score);break}
  for(const a of 'AB')for(let k=1;k<6;k++)await assemble(i,a,k)
 }
 if(!probe){
 for(let i=0;i<3;i++)for(const a of 'AB')primary.push(await exercise(i,a,6,'primary'))
 const scores=(a,k)=>primary.filter(x=>x.a===a).map(x=>x[k])
 const lambda=weight(mean(scores('A','score')),mean(scores('B','score')))
 for(let t=0;t<21;t++){
  const [a,stop,index,u,v]=pick(rolls,lambda).split('\t')
  const k=+stop,i=+index
  assert.ok(i<3&&k>0&&k<6)
  const {score,output}=await exercise(i,a,k,'search')
  const ref=fee(i,'A',6)
  rolls.push({arm:a,k,index:i,score,output,reference:ref})
  path.push({iteration:t+1,a,k,i,u,v,score,output,ref,lambda})
 }
 const selected=choose(rolls,lambda)
 tsv('tree',table(path));put('results/selected.txt',selected+'\n')
 for(let i=3;i<5;i++){
  for(const a of 'AB')primary.push(await exercise(i,a,6,'primary'))
  hold.push(await exercise(i,selected[0],+selected[1],'held'))
 }
 const gate=decision(scores('A','score'),scores('B','score'),scores('A','output'),scores('B','output'))
 tsv('gate',[gate]);tsv('sessions',table(costs));tsv('scores',table(scor));tsv('steps',table(detail))
 const totals=[money([],''),money(costs,'observed')]
 for(const a of 'AB')for(const n of [1,2,3,4,5,6])totals.push(money(included(costs,a,-1,n),a+n))
 for(const a of 'AB')totals.push(money(included(costs,a,-1,6).filter(x=>x.i>=3),a+'-held'))
 totals.push(money(included(costs,selected[0],-1,+selected[1]).filter(x=>x.i>=3),'early-stop-'+selected))
 tsv('cost',totals)
 console.log(gate,selected)
 }
}finally{bs.stdin.end()}
