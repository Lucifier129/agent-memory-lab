import fs from 'node:fs'
import assert from 'node:assert/strict'
import {read} from './make.mjs'
const dir=process.argv[2]
const files=path=>Object.fromEntries(fs.readdirSync(path).sort().map(f=>[f,read(path+'/'+f)]))
for (const id of fs.readdirSync(dir).sort()){
 const d=dir+'/'+id,build=id.startsWith('build')
 if(!fs.existsSync(d+(build?'/end':'/ready')))continue
 const output='runs/'+id+'.json'
 if(fs.existsSync(output))continue
 const get=n=>read(d+'/'+n)
 const log=get('log').trim().split('\n').map(JSON.parse)
 const events=log.filter(e=>e.type=='item.completed'&&['command_execution','file_change'].includes(e.item.type)).map(e=>e.item)
 const answer=get('last').trim()
 assert.equal(log.at(-1).type,'turn.completed',id)
 assert.equal(answer,log.filter(e=>e.type=='item.completed'&&e.item.type=='agent_message').at(-1).item.text.trim())
 assert.equal(get('work/source.txt'),read('books/'+(build?id.at(-1):id[0])+'/source.txt'))
 const data={id,leaf:build?'':get('leaf').trim(),prompt:get('prompt'),answer,start:+get('start'),end:+get('end'),usage:log.at(-1).usage,retries:get('err').split('retrying response stream').length-1,events,
  query:fs.existsSync(d+'/work/q.lade')?get('work/q.lade'):'',mem:files(d+(build?'/work/mem':'/saved'))}
 fs.writeFileSync(output,JSON.stringify(data,null,2)+'\n')
}
