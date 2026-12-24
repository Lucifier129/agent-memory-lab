import {read,put,task} from './data.mjs'
import {load,mem,message,route} from './runner.mjs'
import {maskedMessage} from './masked.mjs'
import {totals,compare,repayment} from './out/econ.mjs'
import {cli,expand} from './out/engine.mjs'
import {score} from './out/score.mjs'
import {pieces} from './out/core.mjs'
import {encode} from './out/history.mjs'
import {bag} from './out/bag.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const partial=process.argv.includes('--partial'),leaf=route()
assert.equal(leaf,'two rich')
const rec=[],cmds=['id\tindex\tstatus\tfind\tmatchStdout\tcommand'],proofs=['id\tanswer\tgold\tequalTrace\tcorrect\texecuted']
const clean=s=>s.replace(/\s+/g,' ').trim()
const save=(k,rows)=>put('results/'+k+'.tsv',rows.join('\n')+'\n')
for(const phase of ['pilot','learn','given','hidden']){
 for(const i of phase==='learn'?[0]:phase==='pilot'?[1,2,3,4,5,6]:[11,12,13,14,15,16]){
 for(const a of phase==='learn'?'HP':phase==='pilot'?'MTD':phase==='given'?'MTSDH':'TDP'){
  const id=phase==='learn'?(a==='H'?'learn':'builder'):(phase==='hidden'?'x':'')+i+a
  if(partial&&!fs.existsSync('runs/'+id+'.json'))continue
  const j=load(id),u=j.usage,calls=j.events.filter(e=>e.type==='command_execution')
  let correct=0,ran=0,find=0,macro=0,book='-',full=0
  if(i){
   const q=task(i,i<10?j.leaf:leaf);book=q.book
   assert.equal(j.prompt,phase==='hidden'?maskedMessage(q,a):message(q,a),id)
   const raw=read('books/'+book+'/source.txt'),h=mem(a),expr=expand(j.answer,h)
   const txt=cli(raw,q.publicText,'',h,['run',j.answer],'manual')
   const code=encode(expr.split(' ').slice(1).join(' '))
   const valid=expr.startsWith('B ')&&bag(code)===bag(q.code)
   correct=score(q,raw,j.answer,h)
   calls.forEach((c,k)=>{
    const f=c.command.includes('./kb find')&&c.exit_code===0
    const r=c.command.includes("./kb") && c.command.includes("run") && clean(c.aggregated_output).includes(clean(txt)) && (txt.startsWith("examples 3/3")||txt.startsWith("examples 1/1"))
    if(f)find=1
    if(r)ran=1
    cmds.push([id,k+1,c.exit_code,+f,+r,clean(c.command)].join('\t'))
   })
   full=+(correct===5&&ran&&valid)
   macro=+(!!ran&&j.answer.includes('~'))
   proofs.push([id,clean(j.answer),pieces(q.code),expr===pieces(q.code),correct,ran].join('\t'))
   if(i>=11)assert.ok(load('learn').end<=j.start)
   if(phase==='hidden')assert.ok(load('builder').end<=j.start)
  }else if(a==='P'){assert.equal(j.prompt,read('induce.txt'));assert.equal(j.code,read('src/order.lade'))}
  rec.push({id,phase,i,book,arm:a,correct,ran,full,find,macro,calls:calls.length,failed:calls.filter(c=>c.exit_code!==0).length,input:u.input_tokens,uncached:u.input_tokens-u.cached_input_tokens,output:u.output_tokens,thinking:u.reasoning_output_tokens,ms:j.end-j.start})
 }
 }
}
if(!partial)assert.equal(rec.length,68)
save('sessions',[Object.keys(rec[0]).join('\t'),...rec.map(r=>Object.values(r).join('\t'))])
save('commands',cmds);save('answers',proofs);save('totals',totals(rec));save('gates',compare(rec,false));save('cumulative',compare(rec,true))
console.log(rec.length,'sessions')
save('repayment',repayment(rec))
