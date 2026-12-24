import {kernel} from './adapter.mjs'
import {query} from './out/reader.ts'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const path=process.argv[2], get=p=>readFileSync(p,'utf8')
let obs
for(const mode of ['F','K','D']){
 const target='results/'+mode+'.json'
 if(path){
   const log=get(path+'/'+mode+'.log').trim().split('\n').map(x=>JSON.parse(x))
   const cmds=log.filter(x=>x.type==='item.completed'&&x.item.type==='command_execution').map(x=>x.item)
   assert.equal(cmds.length,1)
   writeFileSync(target,JSON.stringify({mode,tool:cmds[0],answer:get(path+'/'+mode+'.last'),usage:log.at(-1).usage},null,2)+'\n')
 }
 const r=JSON.parse(get(target))
 assert.equal(r.tool.exit_code,0); assert.match(r.tool.command,/^\/bin\/zsh -l?c 'node reader.mjs'$/)
 const shown=query(kernel,mode,false).join('\n')
 if(obs)assert.equal(shown,obs)
 obs=shown
 assert.equal(r.tool.aggregated_output.trim(),shown)
 assert.deepEqual(r.answer.trim().split('\n'),query(kernel,mode,true))
 console.log('Verified',mode, '18 client answers')
}
