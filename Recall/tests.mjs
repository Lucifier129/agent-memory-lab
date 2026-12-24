import assert from 'node:assert/strict'
import {shelf,open} from './recall.mjs'
import {read,tsv} from './io.mjs'
import {grid,rescan} from './out/app/controls.mjs'
import {gold} from './out/oracle.mjs'
const checks=['corpus\trevision\tquotes\tqueries\tempty\tpairs\tchangedVsPrevious']
for(const b of 'ABC'){
 const source=read('books/'+b+'.txt'),lib=open(b),turns=lib.turns()
 assert.deepEqual(turns,rescan(source))
 assert.equal(turns.join('\n')+'\n',read('books/'+b+'.tsv'))
 const jobs=grid(turns.length)
 let last
 for(const v of [1,2,3]){
  const expected=gold(turns,jobs,v)
  const actual=lib.issue(v,jobs).rows
  assert.deepEqual(actual.map(e=>e.pairs),expected)
  const changed=last?expected.filter((r,i)=>last[i]!==r).length:0
  checks.push([b,v,turns.length,jobs.length,expected.filter(x=>x==='-').length,actual.reduce((a,b)=>a+b.refs.length/2,0),changed].join('\t'))
  last=expected
 }
}
const raw=read('books/B.txt'),lib=shelf(raw),req=['1\t87\t悟空\t师父\t5']
const ticket=lib.issue(3,req)
assert.ok(lib.verify(ticket,3,req))
assert.ok(!lib.verify(lib.issue(2,req),3,req))
assert.ok(!lib.verify(ticket,3,['1\t87\t悟空\t师父\t4']))
const corrupted=structuredClone(ticket)
corrupted.rows[0].refs[0]+='伪'
assert.ok(!lib.verify(corrupted,3,req))
const edited=shelf(raw.replace('師父放心','師父安心'))
assert.ok(!edited.verify(ticket,3,req))
assert.equal(edited.issue(3,req).rows[0].pairs,ticket.rows[0].pairs)
assert.notEqual(edited.issue(3,req).rows[0].refs[0],ticket.rows[0].refs[0])
assert.ok(lib.verify(ticket,3,req))
for(const j of ['1\t2\t未知\t悟空\t1','2\t1\t师父\t悟空\t1','1\t500\t师父\t悟空\t1','1\t2\t师父\t悟空\t0'])assert.throws(()=>lib.issue(3,[j]))
assert.throws(()=>lib.issue(42,req))
assert.throws(()=>shelf('B003 abcd'))
assert.deepEqual(shelf('B001 行\nB002 者道：「師\nB003 父！」').turns(),['Q001\tB001\tB003\t行者\t道\t師父！'])
tsv('grid',checks)
console.log('All three editions, fresh source scan, citation revision and invalidation checks passed.')
const probes=['book\tlo\thi\tstarter\tresponder\tgap\tv1\tv2\tv3']
for(const b of 'ABC'){
 const index=open(b),jobs=index.probe()
 assert.equal(jobs.length,1)
 const receipts=[1,2,3].map(v=>index.issue(v,jobs))
 const outputs=receipts.map(x=>x.rows[0].pairs)
 assert.equal(new Set(outputs).size,3)
 assert.equal(receipts[1].rows[0].refs.length,receipts[2].rows[0].refs.length)
 for(const v of [1,2,3]){
  assert.deepEqual(gold(index.turns(),jobs,v),[outputs[v-1]])
  for(const other of [1,2,3])assert.equal(index.verify(receipts[other-1],v,jobs),v===other)
 }
 probes.push([b,...jobs,...outputs].join('\t'))
}
tsv('probes',probes)
const training=open('A'),examples=read('sample.tsv').trim().split('\n')
for(const v of [2,3]){
 const old=training.issue(v-1,examples).rows,next=training.issue(v,examples).rows
 assert.ok(old.some((x,i)=>x.pairs!==next[i].pairs))
}
