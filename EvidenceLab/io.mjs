import {facts as A} from './out/A/roles.ts'
import {facts as B} from './out/B/roles.ts'
import {facts as C} from './out/C/roles.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {article,key} from './out/engine.ts'
export const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')
export async function open(name){
  assert.ok(['A','B','C'].includes(name),'book A/B/C')
  const frozen=f=>{
    const file='books/'+name+'/'+f,raw=read(file)
    assert.ok(read('inputs.sha256').split('\n').includes(createHash('sha256').update(raw).digest('hex')+'  '+file),'edited input: '+file)
    return raw
  }
  const wiki=article(frozen('wiki.md')),source=frozen('source.txt').trimEnd().split('\n')
  frozen('roles.lade')
  const records=({A,B,C})[name]()
  assert.deepEqual(records,wiki.actors.map((actor,i)=>({__typename:'Fact',id:key(i),actor,ref:wiki.refs[i],action:wiki.actions[i]})))
  for(const r of records)assert.equal(source.filter(s=>s.startsWith(r.ref+' ')).length,1)
  return {wiki,source}
}
