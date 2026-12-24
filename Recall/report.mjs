import {points} from "./out/chart.mjs"
import assert from 'node:assert/strict'
import {isDeepStrictEqual as eq} from 'node:util'
import fs from 'node:fs'
import {get,read,tsv} from './io.mjs'
import {confirmation,repeat,card,grade,route,lines} from './cases.mjs'
import {extra,origin} from './promote.mjs'
import {totals,gates,pairs} from './out/costs.mjs'
import {gold} from './out/oracle.mjs'
import {justify} from './out/receipt.mjs'
import {open} from './recall.mjs'
const [n,l]=route()
assert.equal(n,6);assert.equal(l,'large broad')
const records=[],commands=['session\tcommand\tstatus\texitCode'],queries=['stage\tsession\tbook\trevision\trow\tlo\thi\tfrom\tto\tk\tcorrect\tchanged\tstale\tpairs\tseenRequest\tseenAnswer'],known=new Set(),answers=new Set()
const partial=process.argv.includes('--partial')
function write(r,stage,i=0,rows=[],ok=false,base=''){
 const {id,arm,b:book,v,usage:u}=r
 assert.ok(!records.some(x=>x.id===id))
 assert.deepEqual(JSON.parse(read("usage.json"))[id],{type:"turn.completed",usage:r.usage})
 const events=r.events.filter(e=>e.type==='command_execution')
 events.forEach((e,j)=>commands.push([id,j+1,e.status,e.exit_code??''].join('\t')))
 const same=+(!!base&&!!r['policy.lade']&&get(base)['policy.lade']===r['policy.lade'])
 records.push({id,stage,arm,book,i,v,n:rows.length,correct:rows.filter(x=>x.ok).length,full:+ok,changed:rows.filter(x=>x.changed).length,stale:rows.filter(x=>x.stale).length,badChange:rows.filter(x=>x.changed&&!x.ok).length,pairs:rows.reduce((n,x)=>n+x.pairs,0),same,calls:events.length,failed:events.filter(e=>e.exit_code!==0).length,input:u.input_tokens,cached:u.cached_input_tokens,uncached:u.input_tokens-u.cached_input_tokens,out:u.output_tokens,thinking:u.reasoning_output_tokens,ms:r.end-r.start})
}
for(const a of 'MT')for(const v of [1,2,3]){
 const r=get(a+v)
 assert.equal(r.jobs,read('sample.tsv'))
 assert.equal(r.prompt,read('rules/format.txt')+'\n'+read('lade.txt')+'\n'+read('rules/'+r.task+'.txt'))
 const file=a==='M'?'policy.lade':'notes.md'
 assert.equal(read('states/'+r.id+'/'+file),r[file])
 if(a==='M')assert.deepEqual(JSON.parse(r['evidence.json']),open('A').issue(v,lines('sample.tsv')).rows)
 write(r,'build')
}
for(const [stage,ids,arms] of [['pilot',[1,2,3,4,5,6],'MT'],['confirm',confirmation,'MTF'],['repeat',repeat,'MTF'],['extra',extra,'EDP']]){
 for(const i of ids){
  const leaf=stage==='pilot'?lines('results/allocation.tsv')[i].split('\t')[1]:l
  const {v,b,jobs,turns}=card(i,leaf,'M'),expected=open(b).issue(v,jobs).rows
  assert.deepEqual(expected,justify(turns,jobs,gold(turns,jobs,v)))
  const history=jobs.map((j,k)=>{
    const key=b+'|'+j,answer=b+'|'+expected[k].pairs
    const seen=[+known.has(key),+answers.has(answer)]
    known.add(key);answers.add(answer)
    return seen
  })
  for(const a of arms){
   const id='q'+i+a
   if(partial&&!fs.existsSync('runs/'+id+'.json'))continue
   const r=get(id),base=stage==='extra'?origin(r.base):r.base
   assert.equal(r.base,card(i,leaf,a).base)
   assert.equal(r.prompt,get('q1M').prompt)
   assert.equal(r.jobs,jobs.join('\n')+'\n')
   assert.ok(r.start>=get(base).end)
   assert.deepEqual([r.id,r.v,r.arm,r.b],[id,v,a,b])
   const prev=open(b).issue(Math.max(1,v-1),jobs).rows
   let got=[]
   try{got=JSON.parse(r['evidence.json'])}catch{}
   const rows=expected.map((x,k)=>({ok:+eq(x,got?.[k]),changed:+!eq(x,prev[k]),stale:+(!eq(x,prev[k])&&eq(prev[k],got?.[k])),pairs:x.refs.length/2}))
   if(stage!=='extra')assert.deepEqual(rows,grade(i,leaf,a).rows)
   rows.forEach((x,k)=>queries.push([stage,id,b,v,k+1,jobs[k],x.ok,x.changed,x.stale,x.pairs,...history[k]].join('\t')))
   write(r,stage,i,rows,eq(got,expected),base)
  }
 }
}
if(!partial)assert.deepEqual(fs.readdirSync('runs').filter(f=>f.endsWith('.json')).sort(),records.map(x=>x.id+'.json').sort())
tsv('queries',queries);tsv('commands',commands)
tsv('sessions',[Object.keys(records[0]).join('\t'),...records.map(x=>Object.values(x).join('\t'))])
tsv('totals',totals(records));tsv('pairs',pairs(records));tsv('gates',gates(records))
console.log(records.length,'recorded sessions. Primary gates:',gates(records).slice(1).every(x=>x.endsWith('true')))
tsv('curve',points(records))
