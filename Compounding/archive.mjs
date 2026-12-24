import {read} from './make.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const root=process.argv[2],exists=fs.existsSync
execFileSync(process.execPath,['collect.mjs',root])
const files=p=>Object.fromEntries(fs.readdirSync(p).sort().map(f=>[f,read(p+'/'+f)]))
function save(dir,id,b){
 if(!exists(dir+'/ready'))return
 const output='runs/'+id+'.json'
 if(exists(output))return
 const get=f=>read(dir+'/'+f)
 const log=get('log').trim().split('\n').map(JSON.parse)
 assert.equal(log.at(-1).type,'turn.completed',id)
 assert.equal(get('work/source.txt'),read('books/'+b+'/source.txt'))
 assert.equal(get('last').trim(),log.filter(e=>e.type=='item.completed'&&e.item.type=='agent_message').at(-1).item.text.trim())
 const events=log.filter(e=>e.type=='item.completed'&&['command_execution','file_change'].includes(e.item.type)).map(e=>e.item)
 const data={id,leaf:exists(dir+'/leaf')?get('leaf').trim():'',prompt:get('prompt'),answer:get('last').trim(),start:+get('start'),end:+get('end'),usage:log.at(-1).usage,retries:get('err').split('retrying response stream').length-1,events,query:exists(dir+'/work/q.lade')?get('work/q.lade'):'',mem:files(dir+'/saved')}
 fs.writeFileSync(output,JSON.stringify(data,null,2)+'\n')
}
for(const b of ['B','C'])for(const a of ['P','T']){
 save(root+'/pack/edit'+b+a,'edit'+b+a,b)
 for(const i of [9,10]){
   const id=b+i+a
   save(root+'/pack/g'+id,'g'+id,b)
   for(const k of (a==='P'?[0,3,6]:[3,6]))save(root+'/age/forks/'+id+k+'/'+id,'h'+id+'-'+k,b)
 }
}
