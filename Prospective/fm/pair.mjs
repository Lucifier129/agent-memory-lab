import fs from 'node:fs'
import path from 'node:path'
import {isProgram,target,present,screen} from '../out/front.mjs'
import assert from 'node:assert/strict'
let data=''
for await(const part of process.stdin)data+=part
const args=JSON.parse(data)
if(args.scores){
 console.log(screen(args.scores,args.oa,args.ob))
}else{
 const {files,source,arm,dir}=args
 assert(['A','B'].includes(arm))
 fs.mkdirSync(dir,{recursive:false,mode:0o700})
 const code=[]
 for(const key of files){
  const body=fs.readFileSync(path.join(source,key),'utf8')
  const dest=target(key,body,arm),text=present(key,body,arm)
  if(isProgram(key,body)){
   code.push(key)
   if(arm==='A')assert.equal(text.slice(text.indexOf('\n')+1,text.lastIndexOf('\n',text.length-2)),body)
  }
  const out=path.resolve(dir,dest)
  assert(out.startsWith(path.resolve(dir)+path.sep))
  fs.mkdirSync(path.dirname(out),{recursive:true})
  fs.writeFileSync(out,text,{flag:'wx',mode:0o600})
 }
 console.log(JSON.stringify({code}))
}
