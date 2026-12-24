import {longer} from "../out/extension.ts"
import {batch,prompts,rendered} from '../out/reader.ts'
import {evaluate,verifyWiki,totals,gate,Usage} from '../out/grade.ts'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
const dir=process.argv[2]
const read=f=>readFileSync(f,'utf8')
const wiki=read('readers/build/wiki.md').trimEnd()
verifyWiki(wiki)
const plan=JSON.parse(read('readers/design.json'))
plan.extension=JSON.parse(read('readers/extension.json')).seeds
for(const [phase,other] of [['main','W'],['diagnostic','T'],['extension','W']]){
const all=[],scores=['arm\tseed\tquestion\trole\tcutoff\tanswer\tref\tgold\tgoldRef\tactorHit\trefHit\tjointHit\tstaleActor\tstaleRef\tfutureRef']
for(const seed of plan[phase])for(const arm of [other,'C']){
 const job=arm+seed,game=(seed>=151?longer:batch)(seed)
 const raw='readers/raw/'+job+'.json'
 const path=dir+'/'+job
 if(dir && existsSync(path+'.end')){
   assert.equal(read(path+'.prompt'),read('readers/task.txt')+prompts(game.tasks)+'\n')
   assert.deepEqual(JSON.parse(read(path+'/input.json')),game)
   const log=read(path+'.log').trim().split('\n').map(s=>JSON.parse(s))
   const calls=log.filter(q=>q.type==='item.completed' && q.item.type==='command_execution').map(q=>q.item)
   const actual={arm,seed,game,usage:log.at(-1).usage,ms:Number(read(path+'.end'))-Number(read(path+'.start')),calls,response:read(path+'.last')}
   writeFileSync(raw,JSON.stringify(actual,null,2)+'\n')
 }
 if(!existsSync(raw))continue
 const r=JSON.parse(read(raw)),u=r.usage
 assert.deepEqual(game,r.game)
 assert.equal(r.calls.length,1);assert.equal(r.calls[0].exit_code,0)
 assert.match(r.calls[0].command,/^\/bin\/zsh -l?c 'node read\.mjs'$/)
 assert.equal(r.calls[0].aggregated_output.trimEnd(),rendered(arm,game.history,game.tasks,wiki))
 const rows=evaluate(game,r.response)
 all.push(Usage({arm,seed,input:u.input_tokens,cached:u.cached_input_tokens,output:u.output_tokens,reasoning:u.reasoning_output_tokens,elapsed:r.ms,rows}))
 for (const line of rows)scores.push([arm,seed,line].join('\t'))
}
if(!all.length)continue
const table=['arm\tbatches\tn\tactor\tref\tjoint\tstaleActor\tstaleRef\tfutureRef\tinput\tuncached\toutput\treasoning\tms',totals(all,other),totals(all,'C')]
const g=['base\tpairs\twins\tjoint_diff\tpromote',gate(all,other)]
for(const [name,t] of [['summary',table],['items',scores],['gate',g]])writeFileSync('results/'+phase+'-'+name+'.tsv',t.join('\n')+'\n')
console.log(...table,...g)
}
