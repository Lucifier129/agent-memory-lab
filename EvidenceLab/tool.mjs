// node tool.mjs B K01 K01=K03 K03=K04
// node tool.mjs --case 31 Q101
import {read,open} from './io.mjs'
import {query,consult} from './out/memory.ts'
import {path,key} from './out/engine.ts'
import assert from 'node:assert/strict'
const [arg,k,...edits]=process.argv.slice(2)
let name,q,cache=[]
if(arg==='--case'){
  assert.match(k,/^\d+$/)
  const {inputs}=JSON.parse(read('runs/r'+k+'.json'))
  name=inputs.book
  q=inputs.qs.find(x=>x.id===edits[0])
  assert.ok(q,'no such query')
  cache=path(q.start,q.links)
}else{
  name=arg
  q=query(k,edits)
}
const {wiki,source}=await open(name)
const {__typename,terminal,...answer}=consult(name,q,cache,wiki,source)
const previous=cache.length?cache.map(key):undefined
console.log(JSON.stringify({book:name,id:q.id,previous,terminal:terminal<0?null:key(terminal),...answer},null,2))
