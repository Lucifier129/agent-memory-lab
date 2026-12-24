import {files,read} from './data.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]
for (const id of fs.readdirSync(dir)){
 const d=dir+'/'+id, file='runs/'+id+'.json'
 if (!fs.existsSync(d+'/end')||fs.existsSync(file))continue
 const get=f=>read(d+'/'+f)
 const log=get('log').trim().split('\n').map(JSON.parse)
 assert.equal(log.at(-1).type,'turn.completed',id)
 const events=log.filter(e=>e.type==='item.completed'&&['command_execution','file_change'].includes(e.item.type)).map(e=>e.item)
 const answer=get('last').trim()
 assert.equal(log.filter(x=>x.type==='item.completed'&&x.item.type==='agent_message').at(-1).item.text.trim(),answer,id)
 const orig=get('work/source.txt')
 const book=orig===read('books/B/source.txt')?'B':'C'
 assert.equal(orig,read('books/'+book+'/source.txt'))
 const mem=files(d+'/work/mem')
 let leaf=''
 if(fs.existsSync(d+'/leaf')){
   leaf=get('leaf').trim()
   const [,v,a]=id.match(/^\d+(base|count|rank)([DST])$/)
   assert.deepEqual(mem,files(v+'/'+a),id)
   assert.equal(get('work/wiki.md'),read('books/'+book+'/wiki.md'))
 }
 const job={id,book,leaf,prompt:get('prompt'),answer,events,usage:log.at(-1).usage,start:+get('start'),end:+get('end'),warnings:get('err').split('responses_retry').length-1,
  query:fs.existsSync(d+'/work/q.lade')?get('work/q.lade'):'',mem}
 fs.writeFileSync(file,JSON.stringify(job,null,2)+'\n')
}
