// Additional diagnostic for local compiler / process watchdog failures. The
// paid windows and subsequent agents' actual histories remain fixed throughout.
import {read,json,J,put,mkdir,stream,python,sha} from './io.mjs'
import {execFileSync} from 'node:child_process'
import {rows} from './out/input.mjs'
import {mean} from './out/cost.mjs'
import assert from 'node:assert/strict'
const [columns,...data]=read('results/test_scores.tsv').trim().split('\n').map(l=>l.split('\t'))
const submitted=data.map(xs=>Object.fromEntries(columns.map((k,i)=>[k,isNaN(+xs[i])?xs[i]:+xs[i]])))
const batch=[],results=[],cache=new Map(),failures=[]
for(const x of submitted.filter(x=>['A','B','rule','repeat','A_evidence','B_evidence'].includes(x.label))){
 const key=x.label.startsWith('A')?'A':'B',seq=stream(x.i)
 const inputs=seq.map((_,n)=>rows(seq.slice(0,n+1).map(z=>z.prompt)))
 const fresh=[],repaired=[]
 for(let j=0;j<x.k;j++){
  const id=x.i+(j?key:'S')+j,r=json('runs/'+id+'.json')
  const n=j+1===x.k?90-15*j:15,t=j*15+1
  const timesOut=r.error.includes('ETIMEDOUT')
  const tag=id+'-'+n
  if(!cache.has(tag)){
   const d=J+'/timingAudit/'+id
   mkdir(d)
   let z=[]
   if(!r.error||timesOut){
    if(r.policy){
     put(d+'/policy.lade',r.policy)
     execFileSync(process.env.COMPILER||J+'/ladec',['policy.lade','--target','ts','--out-dir','out'],{cwd:d,stdio:'pipe'})
    }else put(d+'/fixed.tsv',r.fixed)
    const text=execFileSync(process.execPath,[process.cwd()+'/host/execute.mjs',String(t)],{cwd:d,timeout:60000,input:JSON.stringify(inputs.slice(t-1,t-1+n)),encoding:'utf8'})
    z=JSON.parse(text)
    if(timesOut)failures.push({id,n,ms:r.ms,kind:'watchdog-timeout',nonempty:z.filter(y=>y?.transmitters?.length).length})
   }
   const timeline=Array.from({length:n},(_,h)=>z[h]||{transmitters:[]})
   if(!timesOut)for(let h=+(r.duration>90000);h<15;h++)assert.deepEqual(timeline[h],r.outputs[h])
   cache.set(tag,timeline)
  }
  const program=cache.get(tag)
  fresh.push(...program)
  repaired.push(...program.map((v,t)=>t===0&&r.duration>90000?null:v))
 }
 const {restrict}=await import('./out/support.mjs')
 for(const timeline of [repaired,fresh]){
  if(x.label==='repeat')for(let h=x.k*15;h<90;h++)timeline[h]=timeline[x.k*15-1]
  if(x.label.endsWith('evidence'))for(let h=0;h<90;h++)if(timeline[h])timeline[h]={transmitters:restrict(timeline[h].transmitters,inputs[h])}
  batch.push(JSON.stringify([x.i,timeline]))
 }
 results.push({i:x.i,label:x.label,original:x.score})
}
const scores=python(['host/bulk.py'],batch.join('\n')+'\n').trim().split('\n').map(JSON.parse)
for(const [j,r] of results.entries()){
 const a=scores[2*j],b=scores[2*j+1]
 assert.equal(a.prompts,b.prompts);assert.equal(a.prompts,sha(stream(r.i).map(x=>x.prompt).join('')))
 r.watchdogOff=a.score;r.bothOff=b.score
}
const labels=[...new Set(results.map(r=>r.label))]
const totals=labels.map(label=>{const a=results.filter(x=>x.label===label);return {i:'all',label,...Object.fromEntries(['original','watchdogOff','bothOff'].map(k=>[k,mean(a.map(x=>x[k]))]))}})
put('results/watchdog.tsv',[Object.keys(totals[0]).join('\t'),...[...totals,...results].map(x=>Object.values(x).join('\t'))].join('\n')+'\n')
put('results/watchdog.json',JSON.stringify(failures,null,1)+'\n')
