import fs from 'node:fs'
import {execFileSync,spawn} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
export const {J,ROOT}=process.env,read=p=>fs.readFileSync(p,'utf8'),put=(p,s)=>fs.writeFileSync(p,s),json=p=>JSON.parse(read(p)),save=(p,v)=>put(p,JSON.stringify(v,null,1)+'\n'),exists=fs.existsSync,mkdir=d=>fs.mkdirSync(d,{recursive:true}),sha=s=>createHash('sha256').update(s).digest('hex')
export function python(args,input){
 return execFileSync(process.env.PY||J+'/env/bin/python',args,{env:{...process.env,PYTHONPATH:process.env.CL||J+'/slice',LITELLM_LOCAL_MODEL_COST_MAP:'True'},input,encoding:'utf8',maxBuffer:1e7})
}
export function stream(i){
 let p=J+'/stream'+i+'.json'
 if(!exists(p))put(p,python(['host/cl.py','read',i]))
 return json(p)
}
export function work(id){
 const d=J+'/jobs/'+id
 assert(!exists(d))
 mkdir(d+'/work');mkdir(d+'/model')
 fs.copyFileSync(J+'/ladec',d+'/work/ladec',fs.constants.COPYFILE_FICLONE)
 for(const f of ['infer','run','trial.mjs'])fs.copyFileSync('host/'+f,d+'/work/'+f)
 fs.copyFileSync('out/input.mjs',d+'/work/input.mjs')
 return d
}
async function call(d,root,prompt){
 const name=root?'root':'leaf',base=d+'/'+name
 const start=Date.now()
 let log=fs.openSync(base+'.log','w'),err=fs.openSync(base+'.err','w')
 const c=spawn('codex',['exec','--no-subagents','--no-read-memories','--web-search','disabled','--skip-git-repo-check','--ephemeral','--effort','low','-s',root?'workspace-write':'read-only','--json','-o',base+'.last','-'],{cwd:d+(root?'/work':'/model'),stdio:['pipe',log,err]})
 c.stdin.end(prompt)
 const code=await new Promise(ok=>c.on('exit',ok));fs.closeSync(log);fs.closeSync(err)
 const end=Date.now()
 const events=read(base+'.log').trim().split('\n').map(JSON.parse)
 const result=events.at(-1)
 const items=events.filter(e=>e.type==='item.completed').map(e=>e.item)
 if(code!==0||!result.usage)throw Error('No usage '+base+' '+result.type)
 return {start,end,prompt,answer:read(base+'.last'),usage:result.usage,commands:items.filter(e=>e.type==='command_execution'||e.type==='file_change')}
}
export async function recursive(d,prompt,hook){
 const w=d+'/work/'
 let finished=false,leaf=null,sub=null
 const root=call(d,true,prompt).finally(()=>finished=true)
 root.catch(()=>{})
 while(!finished){
  if(!sub&&exists(w+'request')){
   const input=read(w+'request')
   sub=call(d,false,"Offline inference only. No tools, no files. Concisely answer the caller in at most 90 words. Give an actionable recommendation.\n"+input).then(r=>{
    leaf=r;put(d+'/pending',r.answer);fs.renameSync(d+'/pending',w+'reply')
   })
   sub.catch(()=>{})
  }
  if(hook)await hook(w)
  await delay(90)
 }
 const top=await root;await sub
 return {root:top,leaf}
}
