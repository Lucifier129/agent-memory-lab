import {read,put,task} from './data.mjs'
import {bag} from './out/bag.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
export const maskedMessage=(t,a)=>[read('prompt.txt'),read('typed.txt'),read('masked.txt'),'本题操作编号清单 '+bag(t.code)+'。',a==='T'?'':'可选 ./kb find 自动搜索符合操作清单及全部公开示例的候选表达式。'].join('')
const [op,d,id]=process.argv.slice(2)
if(op==='prep'){
 const t=task(+id.slice(1,-1),'two rich'),a=id.at(-1),w=d+'/work/'
 fs.mkdirSync(w,{recursive:true})
 put(d+'/prompt',maskedMessage(t,a));put(d+'/leaf',t.leaf)
 for(const [p,q] of [['guide.md','guide.md'],['masked-kb','kb'],['run','run'],['src/core.lade','core.lade'],['src/lib.lade','lib.lade'],['out/engine.mjs','engine.mjs'],['books/'+t.book+'/source.txt','source.txt'],[process.env.ROOT+'/packages/lang/bin/ladec-native','ladec']])fs.copyFileSync(p,w+q)
 if(a==='D')fs.copyFileSync('plans.txt',w+'plans.txt')
 if(a!=='T')fs.copyFileSync('out/'+(a==='D'?'bag':'order')+'.mjs',w+'search.mjs')
 put(w+'bag.txt',bag(t.code));put(w+'examples.json',JSON.stringify(t.examples));put(w+'data.txt',t.publicText)
}
if(op==='save'){
 const events=read(d+'/log').trim().split('\n').map(JSON.parse)
 const last=events.at(-1);assert.equal(last.type,'turn.completed',id)
 const items=events.filter(e=>e.type==='item.completed').map(x=>x.item)
 const answer=read(d+'/last').trim()
 assert.equal(answer,items.filter(x=>x.type==='agent_message').at(-1).text.trim())
 const f=d+'/work/'+(id==='builder'?'order.lade':'q.lade')
 if(id!=='builder'){
 const t=task(+id.slice(1,-1),'two rich')
 assert.equal(read(d+'/work/source.txt'),read('books/'+t.book+'/source.txt'))
 assert.equal(read(d+'/work/data.txt'),t.publicText);assert.equal(read(d+'/work/bag.txt'),bag(t.code));assert.deepEqual(JSON.parse(read(d+'/work/examples.json')),t.examples)
 }
 const record={id,leaf:read(d+'/leaf'),prompt:read(d+'/prompt'),answer,start:+read(d+'/start'),end:+read(d+'/end'),usage:last.usage,events:items.filter(e=>e.type==='command_execution'||e.type==='file_change'),code:fs.existsSync(f)?read(f):''}
 put('runs/'+id+'.json',JSON.stringify(record,null,2)+'\n')
}
