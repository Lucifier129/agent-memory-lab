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
const load=(i,a,k)=>json(source+'/runs/'+id(i,a,k)+'.json')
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
 const d=J+'/prospective/'+r.id;mkdir(d)
 let z=[]
 if(!r.error){
  if(r.policy){
   put(d+'/policy.lade',r.policy)
   execFileSync(process.env.COMPILER||J+'/ladec',['policy.lade','--target','ts','--out-dir','out'],{cwd:d,stdio:'pipe'})
  }else put(d+'/fixed.tsv',r.fixed)
  const batches=Array.from({length:90-t+1},(_,j)=>rows(seq.slice(0,t+j).map(x=>x.prompt)))
  z=JSON.parse(execFileSync(process.execPath,[process.cwd()+'/host/execute.mjs',String(t)],{cwd:d,input:JSON.stringify(batches),encoding:'utf8',timeout:60000}))
 }
 const full=Array.from({length:91-t},(_,j)=>z[j]||{transmitters:[]})
 const submitted=full.slice(0,15)
 if(late)submitted[0]={transmitters:[]}
 assert.deepEqual(submitted,r.outputs)
 raw.set(r.id,full.slice());if(late)full[0]=null
 tape.set(r.id,full)
}
function actions(i,a,cut,data=tape){
 return Array.from({length:cut},(_,k)=>{
 const full=data.get(id(i,a,k))
 return k+1===cut?full:full.slice(0,15)
 }).flat()
}
const fee=(i,a,k)=>count(included(costs,a,i,k),'output')
import {space,name,terminate,next,rank} from './out/controller.mjs'
import {restrict} from './out/support.mjs'
const train=process.argv[2]==='dev',source=train?(process.env.R||'../ExternalMemory'):'.'
const start=train?0:5,ids=Array.from({length:5},(_,j)=>start+j),raw=new Map()
const options=space(),measure=[],decisions=[],rollouts=[],orig=[]
const lock=train?'':read('selected.txt').trim()
const cfg=options.find(x=>name(x)===lock)
const mode=train?'dev':'test'
const out=(p,x)=>tsv(mode+'_'+p,table(x))
const prefix=new Map(),times=[]
function stop(i,c){
 const start=performance.now()
 let k=6,visited=0
 for(let j=2;j<6;j++){
  const reports=tape.get(id(i,'B',j-1)).slice(0,15).map(x=>x||{transmitters:[]})
  const halted=terminate(c,j,reports,prefix.get(i)[15*j-1])
  visited++
  if(halted){k=j;break}
 }
 times.push({i,candidate:name(c),k,visited,ms:performance.now()-start})
 return k
}
const log=new Map()
async function grade(i,a,k,variant='actual'){
 const key=[i,a,k,variant].join('/')
 if(log.has(key))return log.get(key)
 const z=actions(i,a,k,variant==='noDeadline'?raw:tape)
 assert.equal(z.length,90)
 if(variant==='repeat')for(let b=k*15;b<90;b++)z[b]=z[k*15-1]
 if(variant==='support')for(let b=0;b<90;b++)if(z[b])z[b]={transmitters:restrict(z[b].transmitters,prefix.get(i)[b])}
 const g=await replay(i,z)
 log.set(key,g)
 return g
}
try{
 for(const i of ids){
  const seq=stream(i)
  prefix.set(i,seq.map((_,j)=>rows(seq.slice(0,j+1).map(x=>x.prompt))))
  await assemble(i,'S',0)
  for(const a of train?'B':'AB')for(let k=1;k<6;k++)await assemble(i,a,k)
 }
 if(train){
  for(let t=0;t<45;t++){
   const c=next(rollouts)
   const s=rollouts.filter(r=>r.family===c.family&&r.n===c.n)
   const i=s.length;assert(i<5)
   const k=stop(i,c)
   const r={family:c.family,n:c.n,i,k,score:(await grade(i,'B',k)).score,base:(await grade(i,'B',6)).score,cost:fee(i,'B',k),ref:fee(i,'B',6)}
   rollouts.push(r)
   if(t===32||t===44){
    const summary=rank(rollouts),choice=summary.pop()
    tsv('dev_rank'+(t+1),summary)
    console.log(t+1,choice)
    if(t===44){
     assert(choice)
     if(exists('selected.txt'))assert.equal(choice,read('selected.txt').trim())
     else put('selected.txt',choice+'\n')
    }
   }
  }
  out('uct',rollouts)
 }else{
  assert(cfg)
  const stops=ids.map(i=>stop(i,cfg))
  for(const [j,i] of ids.entries()){
   const k=stops[j]
   for(const [label,a,limit,v] of [['A','A',6],['B','B',6],['rule','B',k],['repeat','B',k,'repeat'],['B3','B',3],['B4','B',4],['B5','B',5],['A_evidence','A',6,'support'],['B_evidence','B',6,'support'],['A_noDeadline','A',6,'noDeadline'],['B_noDeadline','B',6,'noDeadline'],['rule_noDeadline','B',k,'noDeadline']]){
    const g=await grade(i,a,limit,v)
    const cs=included(costs,a,i,limit)
    measure.push({i,label,k:limit,score:g.score,inner:mean(g.rewards.filter((_,h)=>h%15!==0)),last:mean(g.rewards.slice(45)),output:fee(i,a,limit),child:count(cs,'subout'),input:count(cs,'input'),uncached:count(cs,'uncached'),ms:count(cs,'ms'),late:count(cs,'late'),calls:count(cs,'calls'),same:count(cs,'same')})
    g.rewards.forEach((reward,h)=>decisions.push({i,label,k:limit,scan:h+1,reward}))
   }
  }
  out('scores',measure);out('scans',decisions)
  for(const [a,b] of [['A','B'],['B','rule'],['A','rule'],['A','A_evidence'],['B','B_evidence']]){
   const field=(label,f)=>measure.filter(x=>x.label===label).map(x=>x[f])
   const d=decision(field(a,'score'),field(b,'score'),field(a,'output'),field(b,'output'))
   tsv('test_'+a+'_v_'+b,[d]);console.log(a,b,d.split('\n')[1])
  }
 }
 out('sessions',costs)
 save('results/'+mode+'_timings.json',{controller:times,distinctOfficialReplays:log.size,agentWallMs:count(costs,'ms'),chargeEachCommonWindowToBoth:true})
}finally{bs.stdin.end()}
