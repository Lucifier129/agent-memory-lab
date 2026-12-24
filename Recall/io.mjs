import fs from 'node:fs'
import assert from 'node:assert/strict'
export const read=p=>fs.readFileSync(p,'utf8'),put=(p,x)=>fs.writeFileSync(p,x),json=p=>JSON.parse(read(p)),get=id=>json('runs/'+id+'.json'),tsv=(p,rows)=>put('results/'+p+'.tsv',rows.join('\n')+'\n')
export const rules=v=>[1,2,3].slice(0,v).map(k=>read('rules/'+k+'.txt')).join('\n')
export function prep(d,b,v,jobs,arm,task,base){
 const w=d+'/work/'
 fs.mkdirSync(w,{recursive:true})
 for(const [src,dst] of [['answer','answer'],['emit.mjs','emit.mjs'],['out/receipt.mjs','receipt.mjs'],[process.env.ROOT+'/packages/lang/bin/ladec-native','ladec'],['books/'+b+'.txt','source.txt'],['books/'+b+'.tsv','turns.tsv']])fs.copyFileSync(src,w+dst)
 put(w+'jobs.tsv',jobs);put(w+'rules.txt',rules(v))
 if(base)for(const file of ['notes.md','policy.lade'])if(fs.existsSync('states/'+base+'/'+file))fs.copyFileSync('states/'+base+'/'+file,w+file)
 put(d+'/meta',JSON.stringify({b,v,jobs,arm,task,base}))
 put(d+'/prompt',read('rules/format.txt')+'\n'+read('lade.txt')+'\n'+read('rules/'+task+'.txt'))
}
export function collect(d,id){
 const w=d+'/work/',meta=json(d+'/meta')
 const log=read(d+'/log').trim().split('\n').map(JSON.parse)
 assert.equal(log.at(-1).type,'turn.completed',id)
 const items=log.filter(x=>x.type==='item.completed').map(x=>x.item)
 const answer=read(d+'/last').trim()
 assert.equal(answer,items.filter(x=>x.type==='agent_message').at(-1).text.trim())
 for(const [p,x] of [['source.txt',read('books/'+meta.b+'.txt')],['turns.tsv',read('books/'+meta.b+'.tsv')],['rules.txt',rules(meta.v)],['jobs.tsv',meta.jobs],['answer',read('answer')],['emit.mjs',read('emit.mjs')],['receipt.mjs',read('out/receipt.mjs')]])assert.equal(read(w+p),x,p)
 const record={id,...meta,prompt:read(d+'/prompt'),answer,start:+read(d+'/start'),end:+read(d+'/end'),usage:log.at(-1).usage,events:items.filter(e=>['command_execution','file_change'].includes(e.type))}
 for(const f of ['policy.lade','notes.md','evidence.json'])if(fs.existsSync(w+f))record[f]=read(w+f)
 put('runs/'+id+'.json',JSON.stringify(record,null,2)+'\n')
 if(meta.task!=='reader'){
  const p='states/'+id+'/'
  fs.mkdirSync(p,{recursive:true})
  for(const f of ['policy.lade','notes.md'])if(record[f]&&(meta.arm!=='T'||f==='notes.md'))put(p+f,record[f])
 }
 console.log(id,record.usage.output_tokens,record['evidence.json']?.length??0)
}
if(process.argv[1]?.endsWith('/io.mjs')){
 const [op,d,id,a,v,base]=process.argv.slice(2)
 if(op==='init')prep(d,'A',+v,read('sample.tsv'),a,a==='T'?'text':'builder',base||'')
 else if(op==='save')collect(d,id)
}
