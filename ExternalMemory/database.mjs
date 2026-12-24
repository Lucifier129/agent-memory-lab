import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {J,ROOT,sha,json,read,put,exists,work,save,recursive} from './io.mjs'
import {reply} from './out/sql.mjs'
import assert from 'node:assert/strict'
const dir=process.env.CL||J+'/slice'
const file=(a,k)=>'runs-db/'+(k?a:'S')+k+'.json'
async function environment(){
 const p=spawn(process.env.PY||J+'/env/bin/python',[process.cwd()+'/db/env.py'],{cwd:dir,env:{...process.env,PYTHONPATH:dir,LITELLM_LOCAL_MODEL_COST_MAP:'True'},stdio:['pipe','pipe','inherit']})
 const lines=createInterface({input:p.stdout})[Symbol.asyncIterator]()
 const readLine=async()=>{const {value}=await lines.next();if(!value)throw Error('database ended');return JSON.parse(value)}
 const initial=await readLine()
 return {initial,async act(event){p.stdin.write(JSON.stringify(event)+'\n');return readLine()},end(){p.stdin.end()}}
}
async function start(a,k,live){
 const name=file(a,k)
 if(live&&exists(name))return
 const env=await environment()
 try{
 let q=env.initial.text,prior=[],before={},total=0
 for(let h=0;h<(live?k:4);h++){
  const r=json(file(a,h))
  assert.equal(r.task,q)
  before=r.files
  for(const ev of r.events){
   const got=await env.act(ev)
   assert.deepEqual(got,ev.result)
   q=got.next;prior.push(ev);total+=+got.complete
  }
  assert.equal(total,10*(h+1))
 }
 if(!live){console.log(a,prior.length,prior.at(-1).result.total);return}
 const d=work('db'+a+k),w=d+'/work/',events=[]
 const task=q,prompt=read('db/instruction')+'\n'+read('host/lade.txt')
 for(const f of ['q','a','cli.mjs'])fs.copyFileSync('db/'+f,w+f)
 fs.copyFileSync('out/sql.mjs',w+'sql.mjs')
 put(w+'task.txt',q)
 const init={}
 if(k){
  init['history.jsonl']=prior.map(e=>JSON.stringify({action:e.op,statement:e.value,feedback:e.result.feedback,next:e.result.next})).join('\n')+'\n'
  for(const [p,s] of Object.entries(before))if(a==='B'||p==='notes.md')init[p]=s
 }
 for(const [p,s] of Object.entries(init))put(w+p,s)
 let delivered=Date.now(),finished=0
 async function action(event,force=false){
  if(finished===10)return 'WINDOW DONE'
  const ms=Math.max(0,Date.now()-delivered)
  const e={op:event.op,value:event.value,file:event.file,ms,timeout:force||ms>60000}
  if(e.file&&Object.hasOwn(init,e.file))e.unchanged=read(w+e.file)===init[e.file]
  const result=await env.act(e)
  q=result.next;events.push({...e,result})
  if(result.complete)finished++
  delivered=Date.now()
  return reply(result.feedback,result.complete,finished===10,q||'')
 }
 const result=await recursive(d,prompt,async()=>{
  if(!exists(w+'question'))return
  const choice=json(w+'question')
  fs.unlinkSync(w+'question')
  const text=await action(choice)
  put(d+'/new',text+'\n')
  fs.renameSync(d+'/new',w+'response')
 })
 while(finished<10)await action({op:'ANSWER',value:'',file:''},true)
 const files={}
 for(const p of fs.readdirSync(w))if(p==='notes.md'||/^[a-zA-Z0-9_-]+\.sql$/.test(p)){
  files[p]=p==='notes.md'?read(w+p).slice(0,1600):read(w+p)
 }
 save(name,{a,k,task,...result,events,files,inputs:Object.fromEntries(Object.entries(init).map(([p,x])=>[p,sha(x)]))})
 console.log(name,result.root.usage.output_tokens,result.leaf?.usage.output_tokens,events.filter(x=>x.result.ok).length,events.filter(x=>x.timeout).length,Object.keys(files))
 fs.unlinkSync(w+'ladec')
 }finally{env.end()}
}
const [mode,a,k]=process.argv.slice(2)
if(mode==='live')await start(a,+k,true)
else if(mode==='verify')for(const a of 'AB')await start(a,4,false)
else if(mode==='check'){const e=await environment();assert.ok(e.initial.text.length);e.end();console.log('API ready')}
