import {read,put,J,python,stream,sha,json} from './io.mjs'
import {rows} from './out/input.mjs'
import {count,included} from './out/cost.mjs'
import {stopAt,stopTable} from './out/stop.mjs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const tsv=p=>{const [h,...v]=read('results/'+p+'.tsv').trim().split('\n').map(s=>s.split('\t'));return v.map(xs=>Object.fromEntries(xs.map((x,i)=>[h[i],isNaN(+x)?x:+x])))}
const costs=tsv('sessions'),scores=tsv('scores')
const tests=[],info=[]
for(let i=0;i<5;i++){
 const seq=stream(i)
 const k=stopAt(costs,i),actions=[]
 for(let j=0;j<k;j++){
  const r=json('runs/'+i+(j?'B':'S')+j+'.json')
  const reports=r.outputs.slice()
  if(r.duration>90000)reports[0]=null
  actions.push(...reports)
  if(j===k-1&&k<6){
   assert(r.same)
   const start=k*15
   const batches=seq.slice(start).map((_,n)=>rows(seq.slice(0,start+n+1).map(x=>x.prompt)))
   const output=r.error?[]:JSON.parse(execFileSync(process.execPath,[process.cwd()+'/host/execute.mjs',String(start+1)],{cwd:J+'/audit/'+r.id,input:JSON.stringify(batches),timeout:60000,encoding:'utf8'}))
   actions.push(...batches.map((_,n)=>output[n]||{transmitters:[]}))
  }
 }
 assert.equal(actions.length,90)
 tests.push(JSON.stringify([i,actions]))
 const metric=a=>scores.find(x=>x.i===i&&x.a===a&&x.phase==='primary').score
 const items=included(costs,'B',i,k)
 info.push({i,k,base:metric('A'),full:metric('B'),current:count(included(costs,'B',i,6),'output'),output:count(items,'output'),inputs:count(items,'input'),uncached:count(items,'uncached'),ms:count(items,'ms')})
}
const values=python(['host/bulk.py'],tests.join('\n')+'\n').trim().split('\n').map(JSON.parse)
for(const [i,v] of values.entries()){
 assert.equal(v.prompts,sha(stream(i).map(x=>x.prompt).join('')))
 if(info[i].k===6)assert.equal(v.score,info[i].full)
 info[i].candidate=v.score
}
put('results/stop.tsv',stopTable(costs,info).join('\n')+'\n')
