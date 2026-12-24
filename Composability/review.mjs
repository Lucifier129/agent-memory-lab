import {files,read} from './data.mjs'
import {write,load,agents} from './search.mjs'
import {item} from './extensions.mjs'
import {score,mark} from './out/search.ts'
import {expenses,sensitivity,attribution,cumulative} from './out/costs.ts'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const partial=process.argv.includes('--partial')
const [keys,...data]=read('results/sessions.tsv').trimEnd().split('\n').map(x=>x.split('\t'))
const main=data.map(v=>Object.fromEntries(keys.map((k,i)=>[k,['phase','book','arm','state','id'].includes(k)?v[i]:+v[i]])))
const flagged=main.filter(r=>['rank','count','confirm'].includes(r.phase)&&r.ok===0&&(!r.calls||Buffer.byteLength(load(r.id).answer)>1000))
const rows=[...main]
const comparisons=['id\toldCorrect\trepeatCorrect\toldOut\trepeatOut\toldCalls\trepeatCalls\tCLI\trankOperator']
for(const [i,version] of [[22,'count'],[31,'rank']]){
 for(const state of ['base',version])for(const a of agents){
   const id=i+state+a,fn='review/'+id+'.json'
   if(partial&&(!fs.existsSync(fn)||!fs.existsSync('runs/'+id+'.json')))continue
   const r=JSON.parse(read(fn)),orig=load(id),q=item(i,version),u=r.usage
   assert.equal(r.prompt,orig.prompt)
   assert.equal(r.book,q.book)
   assert.deepEqual(r.mem,files(state+'/'+a))
   const calls=r.events.filter(e=>e.type==='command_execution')
   const direct=calls.filter(c=>c.command.includes('./ask')&&c.exit_code===0&&/B\d{3}/.test(c.aggregated_output))
   const sample={id,arm:a,state,step:i,phase:'replication',book:r.book,ok:score(r.answer,q.key),out:u.output_tokens,reason:u.reasoning_output_tokens,input:u.input_tokens,uncached:u.input_tokens-u.cached_input_tokens,ms:r.end-r.start,ask:+!!direct.length,rank:+direct.some(c=>c.command.includes('#2:2'))}
   rows.push(sample)
   comparisons.push([id,score(orig.answer,q.key),sample.ok,orig.usage.output_tokens,sample.out,orig.events.filter(e=>e.type==='command_execution').length,calls.length,sample.ask,sample.rank].join('\t'))
 }
}
if(!partial)assert.equal(rows.length,135)
write('replicates',comparisons)
write('flagged',['id\tstep\tcalls\tfinalBytes',...flagged.map(r=>[r.id,r.step,r.calls,Buffer.byteLength(load(r.id).answer)].join('\t'))])
write('sensitivity',sensitivity(rows,flagged.map(r=>r.step)))
write('costs',expenses(rows))
write('attribution',attribution(main))
write('cumulative',cumulative(main))
assert.deepEqual(files('count/D'),files('base/D'))
