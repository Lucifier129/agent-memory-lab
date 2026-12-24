import fs from 'node:fs'
import assert from 'node:assert/strict'
import {load,ranking} from './rank.mjs'
import {question,prompt,read} from './make.mjs'
import {score} from './out/study.ts'
import {check} from './out/audit.ts'
import {trajectories,summary} from './out/trends.ts'
const [n,l]=ranking()
assert.equal(n,6)
const partial=process.argv.includes('--partial')
const points=[],saved=['id\tbook\ti\tarm\tk\tout\tok\tinputs\tuncached\tms\tcalled'],errors=['id\trow\tgold\tanswer']
const out=(name,rows)=>fs.writeFileSync('results/'+name+'.tsv',rows.join('\n')+'\n')
function inspect(id,b,i,arm,k){
 if(partial&&!fs.existsSync('runs/'+id+'.json'))return
 const r=load(id),u=r.usage
 let ok=0
 if(i){
   const q=question(b,i,l)
   assert.equal(r.leaf,l)
   assert.ok(check(read('books/'+b+'/source.txt'),q.body,q.key))
   assert.equal(r.prompt,prompt(q,arm),id)
   const s=score(r.answer,q.key)
   ok=s.ok
   q.key.forEach((gold,j)=>{if(gold!==s.normalized[j])errors.push([id,j,gold,s.normalized[j]].join('\t'))})
 }else assert.equal(r.prompt,read('help.txt')+read(arm+'.txt')+read('consolidate.txt')+(arm==='P'?read('cli.txt'):''))
 const prev=k==='package'?'edit'+b+arm:k==='0'?'build'+b:b+(k==='full'?i-1:k==='edit'?6:k)+arm
 assert.ok(load(prev).end<=r.start,id)
 const called=r.events.filter(e=>e.type==='command_execution'&&e.exit_code===0&&e.command.includes('./ask')&&e.aggregated_output.includes('B')).length
 const item={b,i,arm,k,out:u.output_tokens,ok,inputs:u.input_tokens,uncached:u.input_tokens-u.cached_input_tokens,ms:r.end-r.start,called}
 points.push(item);saved.push([id,...Object.values(item)].join('\t'))
}
for(const b of ['B','C'])for(const a of ['P','T']){
 inspect('edit'+b+a,b,0,a,'edit')
 for(const i of [9,10]){
   const r=b+i+a
   inspect(a==='P'?'h'+r+'-0':b+i+'F',b,i,a,'0')
   for(const k of ['3','6'])inspect('h'+r+'-'+k,b,i,a,k)
   inspect(r,b,i,a,'full')
   inspect('g'+r,b,i,a,'package')
 }
}
if(!partial)assert.equal(points.length,44)
out('depth',saved);out('by-depth',summary(points));out('trajectories',trajectories(points));out('depth-errors',errors)
