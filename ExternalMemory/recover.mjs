// Only salvage already delivered root work on a failed child transport.
// Reuse the frozen runner's exact preparation, compiler invocation and output processing.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {J,read,put,exists,json,save,sha,mkdir} from './io.mjs'
const id=process.argv[2],d=J+'/jobs/'+id
const log=name=>read(d+'/'+name+'.log').trim().split('\n').map(JSON.parse)
const root=log('root')
const hasContent=events=>events.some(x=>x.type==='item.completed'&&x.item.type!=='error')
mkdir('transport')
if(root.at(-1).type==='turn.failed'&&!hasContent(root)&&!exists(d+'/work/request')){
 assert(!root.some(x=>x.usage))
 const prefix=id+'-'+Math.trunc(fs.statSync(d+'/root.log').birthtimeMs)
 save('transport/'+prefix+'.json',root.filter(x=>x.type!=='thread.started'))
 fs.renameSync(d,J+'/'+prefix)
 console.log('Zero-response transport failure archived',id)
}else{
 assert.match(id,/^[0-4][ABS][0-5]$/)
 assert.equal(root.at(-1).type,'turn.completed')
 const leaf=log('leaf')
 assert.equal(leaf.at(-1).type,'turn.failed')
 assert(!hasContent(leaf)&&!leaf.some(x=>x.usage))
 assert(!exists(d+'/work/reply'))
 assert(root.some(e=>e.item?.aggregated_output?.includes('inference timeout')))
 const st=fs.statSync(d+'/root.log')
 const start=Math.round(st.birthtimeMs),end=Math.round(Math.max(st.mtimeMs,fs.statSync(d+'/root.err').mtimeMs))
 assert(end-start>91000||end-start<89000)
 const payload={root:{start,end,prompt:read('host/prompt')+'\n'+read('host/lade.txt'),answer:read(d+'/root.last'),usage:root.at(-1).usage,commands:root.filter(e=>e.type==='item.completed'&&['command_execution','file_change'].includes(e.item.type)).map(e=>e.item)},leaf:null,timeoutEvidence:leaf.filter(x=>x.type!=='thread.started'),durationSource:'CLI log creation to last write, after missing child receipt'}
 save('transport/'+id+'.json',{start,end,events:payload.timeoutEvidence,request:read(d+'/work/request')})
 assert(!exists('runs/'+id+'.json'))
 const src=read('run.mjs').split("if(process.argv[1]?.endsWith")[0]
  .replace('const d=work(id)','const d=J+"/jobs/"+id')
  .replace('for(const [p,s] of Object.entries(inputs))put(w+p,s)','')
  .replace('let result=await recursive(d,prompt)','const result='+JSON.stringify(payload))
 put('.recover-'+id+'.mjs',src+'\nawait step('+id[0]+',"'+id[1]+'",'+id[2]+')')
 try{await import('./.recover-'+id+'.mjs')}finally{fs.unlinkSync('.recover-'+id+'.mjs')}
}
