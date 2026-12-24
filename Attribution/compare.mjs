import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {summary} from './attribution.mjs'
const src=path.resolve(process.env.X||'../Prospective')
process.chdir(src)
const file=n=>pathToFileURL(path.join(src,n)).href
const {J,stream,read,put,json,mkdir,sha,python}=await import(file('io.mjs'))
const {rows}=await import(file('out/input.mjs'))
const load=key=>{const [cols,...ls]=read('results/'+key+'.tsv').trim().split('\n').map(l=>l.split('\t'));return ls.map(v=>Object.fromEntries(cols.map((c,j)=>[c,isNaN(+v[j])?v[j]:+v[j]])))}
const scores=load('test_scores'),scans=load('test_scans'),watch=load('watchdog')
const tests=[],pairs=[],cutoffs=[],timing=[]
for(const i of [5,6,7,8,9]){
 const saved=scores.find(s=>s.i===i&&s.label==='rule')
 const k=saved.k,t=k*15,seq=stream(i)
 const prefix=Array.from({length:k},(_,j)=>json('runs/'+i+(j?'B':'S')+j+'.json'))
 const start=prefix.flatMap(r=>r.outputs.map((x,h)=>r.duration>90000&&h===0?null:x))
 const last=prefix.at(-1)
 assert(last.policy&&!last.error)
 const d=fs.mkdtempSync(path.resolve(J,'evidence-'+i+'-'))
 put(d+'/policy.lade',last.policy)
 execFileSync(process.env.COMPILER||J+'/ladec',['policy.lade','--target','ts','--out-dir','out'],{cwd:d,stdio:'pipe'})
 const data=seq.map((_,j)=>rows(seq.slice(0,j+1).map(x=>x.prompt)))
 const later=data.slice(t)
 const evaluate=(arrays)=>{
  const results=JSON.parse(execFileSync(process.execPath,[src+'/host/execute.mjs',String(t+1)],{input:JSON.stringify(arrays),cwd:d,encoding:'utf8',timeout:90000}))
  assert(results.every(Boolean));return results
 }
 const fixed=evaluate(later.map(()=>data[t-1]))
 const fresh=evaluate(later)
 for(const xs of [later.map(()=>start.at(-1)),fixed,fresh])tests.push(JSON.stringify([i,start.concat(xs)]))
 cutoffs.push({i,t})
}
const result=python(['host/bulk.py'],tests.join('\n')+'\n').trim().split('\n').map(JSON.parse)
for(const [j,{i,t}] of cutoffs.entries()){
 const observed=label=>scans.filter(x=>x.i===i&&x.label===label).map(x=>x.reward)
 const [a,b,c]=result.slice(j*3,j*3+3)
 for(const v of [a,b,c])assert.equal(v.prompts,sha(stream(i).map(x=>x.prompt).join('')))
 assert.deepEqual(a.rewards,observed('repeat'));assert.deepEqual(c.rewards,observed('rule'))
 const full=observed('B')
 for(const ys of [full,b.rewards,c.rewards])assert.deepEqual(ys.slice(0,t),a.rewards.slice(0,t))
 const sum=ys=>ys.slice(t).reduce((p,q)=>p+q,0)
 const entry=key=>watch.find(x=>x.i===i&&x.label===key)
 const base=entry('repeat'),r=entry('B'),pg=entry('rule')
 pairs.push({i,n:90-t,repeat:sum(a.rewards),clock:sum(b.rewards),full:sum(c.rewards),refresh:sum(full),repair:sum(a.rewards)+90*(r.watchdogOff-base.watchdogOff),noLimits:90*(r.bothOff-base.bothOff),programNoLimits:90*(pg.bothOff-base.bothOff)})
 for(let h=t;h<90;h++)timing.push([i,h+1,a.rewards[h],b.rewards[h],c.rewards[h],full[h]].join('\t'))
}
const target=path.dirname(new URL(import.meta.url).pathname)
put(target+'/comparison.tsv',summary(pairs).join('\n')+'\n')
put(target+'/steps.tsv',['order\tscan\trepeat\tfrozenInput\tnewInput\trefresh',...timing].join('\n')+'\n')
