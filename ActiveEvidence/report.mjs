import {prove} from './out/proof.mjs'
const reasons=['job\tbook\tname\tblock\tvalue\torigin\tminimalPremisesGivenCounts']
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {read,put,raw,task,save} from './data.mjs'
import {load,message,validate,memory,route} from './collect.mjs'
import {prior,replay,warmMessage} from './warm.mjs'
import {start,add} from './out/state.mjs'
import {counterexamples} from './out/replay.mjs'
import {totals,test,breakdown} from './out/report.mjs'
import {simulate} from './out/control.mjs'
const partial=process.argv.includes('--partial'),leaf=route()
const cases=[],steps=['job\tstep\tbook\tname\tblock\tpre\tpositive\tbits\tbestBits\tmaxEntropy\tfalsifiedWorld\tpredicted\tobserved\tpost\tdiscarded\tpassage']
const commands=['job\tn\texit\tcommand'],proofs=['job\tindices\treused\tread\tcertified\tnewlyDeterminedWithoutRead']
const first=[]
const clean=s=>s.replace(/\s+/g,' ').trim()
function addRun(id){
 if(partial&&!fs.existsSync('runs/'+id+'.json'))return
 const r=load(id),a=r.arm??'reuse',i=r.i??0,u=r.usage
 const calls=r.events.filter(e=>e.type==='command_execution')
 calls.forEach((e,k)=>commands.push([id,k+1,e.exit_code,clean(e.command)].join('\t')))
 const row={id,arm:a,i,book:'-',worlds:0,left:0,known:0,reads:0,active:0,automatic:0,correct:0,calls:calls.length,fail:calls.filter(e=>e.exit_code!==0).length,input:u.input_tokens,uncached:u.input_tokens-u.cached_input_tokens,output:u.output_tokens,ms:r.end-r.start}
 if(i){
  const t=task(i,r.leaf)
  if(a!=='train')assert.equal(leaf,r.leaf)
  const warm=a==='W'
  assert.equal(r.prompt,warm?warmMessage():message(a))
  assert.deepEqual(r.initial,memory(i,warm?'6':a))
  if(a==='train'&&i>1)assert.ok(load('train'+(i-1)).end<=r.start)
  if(i>10)assert.ok(load('train6').end<=r.start)
  let s=start(t.card),known=[],ok,sources=[]
  row.book=t.book;row.worlds=row.left=s.values.length
  if(warm){
   const h=prior(i,leaf),v=replay(t,r,h)
   assert.deepEqual(r.known,v.known);known=v.known;row.left=v.left;ok=v.ok;s=v.s;sources=v.sources;row.known=sources.length
   assert.ok(load(i<=14?'q'+(i-2)+'-6':'w'+(i-2)).end<=r.start)
  }else{
   ok=validate(t,r)
   for(const e of r.evidence)s=add(t.card,s,e.j,e.quote)
  }
  if(ok)reasons.push(...prove(t,id,known,s))
  const trace=counterexamples(id,t,known,s)
  steps.push(...trace)
  row.active=trace.filter(x=>x.split('\t')[9]==='true').length
  row.automatic=+r.evidence.some(e=>e.how==='auto');row.reads=trace.length;row.correct=+ok
  const opened=s.log.map(e=>e.id)
  proofs.push([id,t.card.ids.join(','),sources.join(','),opened.join(','),s.answer,t.card.ids.filter((x,j)=>!opened.includes(x)&&(!known.length||known[j]==='?')).join(',')].join('\t'))
 }else assert.equal(r.prompt,read('recall.txt'))
 cases.push(row)
}
for(let i=1;i<=6;i++)addRun('train'+i)
addRun('reuse')
for(let i=11;i<=18;i++){
 const t=task(i,leaf)
 first.push(simulate(t,raw(t.book),'first'))
 for(const a of ['T','1','3','6'])addRun('q'+i+'-'+a)
 if(i>=13)addRun('w'+i)
}
if(!partial)assert.equal(cases.length,45)
save('sessions',[Object.keys(cases[0]).join('\t'),...cases.map(r=>Object.values(r).join('\t'))])
save('counterexamples',steps);save('evidence',proofs);save('commands',commands)
save('totals',totals(cases));save('gates',test(cases,first));save('ablation',breakdown(read('results/replay.tsv').trim().split('\n').slice(1).map(x=>x.split('\t'))))
console.log(cases.length,'sessions and',steps.length-1,'observed counterexamples')

save('reasons',reasons)
