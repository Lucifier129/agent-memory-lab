import * as m from './out/model.ts'
import * as p from './out/policy.ts'
import {kernel as k,lockIndex} from './adapter.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const set=process.argv[2]
const def=JSON.parse((await import('node:fs')).readFileSync('matrix.json','utf8'))[set]
const rows=['n\tseed\tpos\tgap\tprobes\tbatch\tarm\tchecked\tindex_ns\tupdate_ns']
for(const seed of def.seeds) {
 const n=def.n
 const g=m.build(k,n,seed), idx=[]
 const caches={}
 for(const arm of 'FKD'){
   const c=caches[arm]=m.empty(k,g)
   m.rebuild(k,g,c)
   if(arm==='D'){
     for(let j=0;j<7;j++){
       const v=j===6?c:m.empty(k,g), start=k.now()
       m.indexGraph(g,v); assert(m.validate(g,v)); lockIndex(v)
       idx.push(k.now()-start)
     }
   }
 }
 const setup=idx.sort((a,b)=>a-b)[3]
 for(const cost of def.probes){
   const actions=m.probes(k,cost)
   for(const mode of 'FKD')caches[mode].probes=actions
   const menu=def.positions.map(pos=>p.edit(g,pos,seed))
   for(let r=-1;r<6;r++){
     for(const [j,delta] of menu.entries()){
       for(const gap of def.gaps){
         const order=['FKD','KDF','DFK','DKF','KFD','FDK'][(j+r+seed)%6]
         let first
         for(const mode of order){
           const c=caches[mode]
           c.gap=gap
           const t=m.apply(k,g,c,mode,delta,false)
           const obs=k.text(c.cells.at(-1))
           if(first===undefined)first=obs
           assert.equal(first,obs)
           if(r>=0)rows.push([n,seed,delta.name,gap,cost,r,mode,t.checked,mode==='D'?setup:0,t.elapsed].join('\t'))
           m.apply(k,g,c,mode,delta,true)
         }
       }
     }
   }
 }
}
writeFileSync('results/'+set+'.tsv',rows.join('\n')+'\n')
console.log(set,rows.length-1)
