import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {J,read,put,json,save,exists,mkdir,stream,work,recursive,sha} from './io.mjs'
import {rows,decode} from './out/input.mjs'
import assert from 'node:assert/strict'
const file=(i,a,k)=>'runs/'+i+(k?a:'S')+k+'.json'
const prompt=read('host/prompt')+'\n'+read('host/lade.txt')
export function prep(seq,t){
 const current=seq[t-1].prompt
 return {'task.txt':(t===1?'':seq[0].prompt.split('--- Scan ')[0])+current,'scan':String(t)+'\n','peaks.tsv':rows(seq.slice(0,t).map(x=>x.prompt)).join('\n')+'\n'}
}
async function step(i,a,k){
 const path=file(i,a,k);if(exists(path))return
 let seq=stream(i),t=k*15+1,id=i+a+k
 const d=work(id),w=d+'/work/'
 const inputs=prep(seq,t)
 if(k){
  const prev=json(file(i,a,k-1))
  if(a==='B'&&prev.policy)inputs['policy.lade']=prev.policy
  if(prev.notes)inputs['notes.md']=prev.notes
  inputs['reports.jsonl']=Array.from({length:k},(_,j)=>json(file(i,a,j)).outputs).flat().map(x=>JSON.stringify(x)).join('\n')+'\n'
 }
 for(const [p,s] of Object.entries(inputs))put(w+p,s)
 let result=await recursive(d,prompt)
 for(const [p,s] of Object.entries(prep(seq,t)))assert.equal(read(w+p),s)
 const policy=exists(w+'policy.lade')?read(w+'policy.lade'):''
 const fixed=exists(w+'fixed.tsv')?read(w+'fixed.tsv'):''
 const notes=exists(w+'notes.md')?read(w+'notes.md').slice(0,1200):''
 const duration=result.root.end-result.root.start
 let error=''
 try{
  if(policy)execFileSync('./ladec',['policy.lade','--target','ts','--out-dir','out'],{cwd:w,stdio:'pipe',timeout:4000})
  else if(!fixed)throw Error('missing submission')
 }catch(e){error=e.message.slice(0,250)}
 const now=Date.now()
 let answers=[]
 if(!error){
  try{
   const batches=Array.from({length:15},(_,j)=>rows(seq.slice(0,t+j).map(x=>x.prompt)))
   answers=JSON.parse(execFileSync(process.execPath,[process.cwd()+'/host/execute.mjs',String(t)],{cwd:w,input:JSON.stringify(batches),timeout:3500,encoding:'utf8'}))
  }catch(e){error=e.message.slice(0,450)}
 }
 const outputs=Array.from({length:15},(_,j)=>(j===0&&duration>90000)||!answers[j]?{transmitters:[]}:answers[j])
 const same=!!policy&&policy===inputs['policy.lade']
 save(path,{i,a,k,id,t,inputs:Object.fromEntries(Object.entries(inputs).map(([x,v])=>[x,sha(v)])),...result,duration,ms:Date.now()-now,error,policy,notes,fixed,same,outputs})
 console.log(id,Math.round(duration/1000),result.root.usage.output_tokens,result.leaf?.usage.output_tokens,same,error.slice(0,50),outputs[0].transmitters.length)
 fs.unlinkSync(w+'ladec')
}
if(process.argv[1]?.endsWith('/run.mjs')){
 const [i,a,lo,hi]=process.argv.slice(2)
 for(let k=+lo;k<=+hi;k++)await step(+i,a,k)
}
