import {read,question} from './make.mjs'
import {check} from './out/audit.ts'
import {argsFor,parse} from './out/loader.ts'
import {load} from './rank.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let n=0
for(const b of ['B','C']){
 const {query}=await import('./tools/'+b+'/api.mjs')
 for(const [f,s] of Object.entries(load('edit'+b+'P').mem))assert.equal(s,read('tools/'+b+'/mem/'+f))
 const source=read('books/'+b+'/source.txt')
 assert.equal(source,read('tools/'+b+'/source.txt'))
 for(const leaf of ['same plain','next plain','same minus','next minus']){
   for(let i=1;i<=12;i++){
    const q=question(b,i,leaf)
    assert.ok(check(source,q.body,q.key))
    const [lo,hi]=q.key[0].split(' ')
    const values=argsFor(b,leaf,lo,hi,q.body)
    const got=parse(b,query(values))
    assert.deepEqual(got,q.key.slice(1))
    n+=got.length
   }
 }
 assert.match(query(['0','10','a']),/usage/i)
}
console.log('Independent CLI checks with supplied anchor IDs:',n)
