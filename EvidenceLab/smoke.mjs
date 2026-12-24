import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {open,read} from './io.mjs'
import {path} from './out/engine.ts'
import {consult} from './out/memory.ts'
for(const b of ['A','B','C'])await open(b)
const invoke=(...args)=>{
  const run=p=>execFileSync(process.execPath,[p,...args],{encoding:'utf8'})
  const answer=run('memory.mjs')
  assert.equal(run('tool.mjs'),answer)
  return JSON.parse(answer)
}
const b=invoke('B','K01','K01=K04')
assert.deepEqual([b.actor,b.ref],['白骨精','B027'])
assert.match(b.source,/\nB042 /)
assert.equal(invoke('B','K01','K01=K04','K04=K01').status,'cycle')
assert.equal(invoke('B','K01','K01=K04','K04=缺').status,'missing')
assert.equal(invoke('B','K01','K01=K04','K01=原').actor,'孙悟空')
assert.equal(invoke('--case','4','Q101').reused,false)
assert.equal(invoke('--case','31','Q101').reused,true)
const {wiki,source}=await open('B')
const q=JSON.parse(read('runs/r31.json')).inputs.qs[0]
const prior=path(q.start,q.links)
const hit=consult('B',q,prior,wiki,source)
assert.ok(hit.reused)
const {wiki:other,source:second}=await open('C')
assert.deepEqual(consult('C',q,prior,other,second),{...consult('C',q,[],other,second),reused:true})
