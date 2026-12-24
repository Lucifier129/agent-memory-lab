import {read,plan,files} from './data.mjs'
import {item,learn} from './extensions.mjs'
import {score,mark} from './out/search.ts'
import {expression} from './out/audit.ts'
import {aggregate,compare,gates} from './out/metrics.ts'
import {load,route,agents,write} from './search.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const partial=process.argv.includes('--partial')
const [n,frozen]=route()
assert.equal(n,6)
const data=[],answers=['id\trow\tgold\tanswer\tok'],use=['id\tcmd#\tstatus\tdirectAsk\tDSL\trankOp\tstdoutBytes\tcommandExcerpt'],schedule=['id\tstarted\tended\twarnings\tshape\tleaf']
const ids=JSON.parse(read('extra.json')).ids
const reader=read('reader.txt')
function add(phase,i,state,a){
 const build=phase==='build',editor=phase==='editor',isRead=!build&&!editor
 const id=build?'build'+a:editor?'edit'+state+a:i+state+a
 if(partial&&!fs.existsSync('runs/'+id+'.json'))return
 const j=load(id),u=j.usage
 assert.equal(j.id,id)
 const leaf=phase==='explore'?j.leaf:phase==='confirm'?frozen:editor?state:phase
 const q=build?null:item(i,leaf)
 assert.equal(j.book,build?'B':q.book)
 if(isRead){
   assert.equal(j.leaf,leaf)
   assert.equal(j.prompt,reader+'\n'+q.body,id)
   assert.ok(load(state==='base'?'build'+a:'edit'+state+a).end<=j.start)
 }else if(editor){
   assert.equal(j.prompt,learn(a,state))
   assert.ok(load('build'+a).end<=j.start)
 }else assert.equal(j.prompt,read('basic.txt')+read('build.txt')+(a==='T'?'':read('compute.txt'))+read(a+'.txt'))
 assert.deepEqual(j.mem,files(state+'/'+a),id)
 const ok=build?0:score(j.answer,q.key)
 if(!build)q.key.forEach((gold,k)=>answers.push([id,k+1,gold,mark(j.answer)[k]??'',mark(j.answer)[k]===gold].join('\t')))
 const calls=j.events.filter(c=>c.type==='command_execution')
 let ask=0,program=0,rank=0,volume=0
 for(const [k,c] of calls.entries()){
   const cmd=c.command, bytes=Buffer.byteLength(c.aggregated_output)
   const direct=cmd.includes('./ask') && c.exit_code===0 && /B\d{3}/.test(c.aggregated_output)
   const isDSL=a==='D' && direct && cmd.includes('@')
   const isRank=a==='D' && direct && cmd.includes('#2:2')
   if(direct)ask=1
   if(isDSL)program=1
   if(isRank)rank=1
   volume+=bytes
   const pos=Math.max(0,cmd.indexOf('./ask'))
   use.push([id,k+1,c.exit_code,+direct,+isDSL,+isRank,bytes,cmd.slice(pos,pos+160).replace(/\s+/g,' ')].join('\t'))
 }
 schedule.push([id,j.start,j.end,j.warnings,q?.shape??'-',leaf].join('\t'))
 data.push({id,phase,step:i,book:j.book,arm:a,state,ok,out:u.output_tokens,reason:u.reasoning_output_tokens,input:u.input_tokens,uncached:u.input_tokens-u.cached_input_tokens,ms:j.end-j.start,calls:calls.length,failures:calls.filter(c=>c.exit_code!==0).length,query:Buffer.byteLength(j.query),ask,program,rank,volume})
}
for(const a of agents){
 add('build',-1,'base',a)
 add('editor',0,'count',a)
 add('editor',30,'rank',a)
}
for(const [phase,list] of Object.entries({explore:plan.explore,confirm:plan.confirm,count:plan.growth,rank:ids})){
 for(const i of list)for(const state of i<20?['base']:['base',phase])for(const a of agents)add(phase,i,state,a)
}
if(!partial){assert.equal(data.length,123);assert.equal(new Set(data.map(x=>x.id)).size,123)}
write('items',answers);write('commands',use);write('schedule',schedule)
write('sessions',[Object.keys(data[0]).join('\t'),...data.map(r=>Object.values(r).join('\t'))])
write('totals',aggregate(data));write('gates',gates(data))
write('pairs',['phase\ti\tbook\tD0\tS0\tT0\tD\tS\tT\tDgain\tSgain\tTgain\tDcheaperBoth\tDcheaperBefore\tfull\tn',...compare(data,'confirm',plan.confirm),...compare(data,'count',plan.growth),...compare(data,'rank',ids)])
console.log(data.length,'sessions')
