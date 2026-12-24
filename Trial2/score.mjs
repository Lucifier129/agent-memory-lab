import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {grade,won} from './out/score.ts'
import {read} from './out/read.ts'
import {sample} from './out/sample.ts'
import {judge} from './out/chain.ts'
const get=f=>readFileSync(f,'utf8').trimEnd()
const rows=[['stage','batch','arm','correct','X_hit','Y_hit','false_X','false_Y','flip_n','flip_hit','input','cached','noncached','output','reasoning','elapsed_ms','calls']]
const items=[['stage','batch','arm','id','expected','actual','g_changed_by_f']]
const pairs=[['stage','batch','arm','C_correct','other_correct','C_X','other_X','C_output','other_output','C_reason','other_reason','C_ms','other_ms','win']]
for(let i=1;i<=16;i++){
 const stage=i<=8?1:2,other=i<=8?'F':'E'
 const tasks=get('eval/'+i+'.tsv').split('\n')
 assert.deepEqual(tasks,sample(i))
 assert.equal(get('eval/'+i+'.key'),tasks.map(r=>r.split('\t')[0]+' '+judge(r)).join('\n'))
 assert.equal(grade(tasks,get('eval/'+i+'.key').split('\n')).hit,12)
 const data=[]
 for(const arm of [other,'C']){
   const name='raw/'+arm+i+'.json'
   if(!existsSync(name))continue
   const job=JSON.parse(get(name))
   assert.equal(job.arm,arm);assert.equal(job.batch,i)
   const answer=job.answer.trim().split('\n')
   const res=grade(tasks,answer)
   assert.equal(job.calls.length,1,name)
   const call=job.calls[0]
   assert.match(call.command,/^\/bin\/zsh -l?c 'node read\.mjs'$/)
   assert.equal(call.exit_code,0)
   assert.equal(call.aggregated_output.trimEnd(),read(arm,tasks))
   const u=job.usage
   const ms=job.end_ms-job.start_ms
   rows.push([stage,i,arm,res.hit,res.x,res.accept,res.falseX,res.falseY,res.flip,res.flipHit,u.input_tokens,u.cached_input_tokens,u.input_tokens-u.cached_input_tokens,u.output_tokens,u.reasoning_output_tokens,ms,job.calls.length])
   for(const line of res.items)items.push([stage,i,arm,line])
   data.push({hit:res.hit,x:res.x,out:u.output_tokens,r:u.reasoning_output_tokens,ms})
 }
 if(data.length===2) {
   const [f,c]=data
   pairs.push([stage,i,other,c.hit,f.hit,c.x,f.x,c.out,f.out,c.r,f.r,c.ms,f.ms,+won(c.hit,f.hit,c.out,f.out)])
 }
}
for(const [n,t] of [['sessions',rows],['items',items],['pairs',pairs]]) {
 const s=t.map(r=>r.join('\t')).join('\n')+'\n'
 writeFileSync(n+'.tsv',s)
 if(n==='pairs')process.stdout.write(s)
}
import {totals,advance} from './out/aggregate.ts'
const lines=get('sessions.tsv').split('\n')
const summary=['stage\tarm\tsessions\tn\t'+rows[0].slice(3).join('\t')]
for(const [i,a] of [['1','F'],['1','C'],['2','E'],['2','C']])summary.push(totals(lines,i,a))
writeFileSync('totals.tsv',summary.join('\n')+'\n')
console.log(summary.join('\n'))
console.log('stage1 gate',advance(get('pairs.tsv').split('\n')))
if(process.argv.includes('--gate')&&!advance(get('pairs.tsv').split('\n')))process.exitCode=3
