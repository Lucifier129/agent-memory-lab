import {json,read,put} from './data.mjs'
const d=process.argv[2]+'/reuse/'
const log=read(d+'log').trim().split('\n').map(JSON.parse)
if(log.at(-1).type!=='turn.completed'||read(d+'work/recall.lade')!==read('snapshots/recall.lade'))throw Error('builder')
const r={id:'reuse',prompt:read(d+'prompt'),answer:read(d+'last').trim(),usage:log.at(-1).usage,events:log.filter(x=>x.type==='item.completed'&&['command_execution','file_change'].includes(x.item.type)).map(x=>x.item),start:+read(d+'start'),end:+read(d+'end')}
put('runs/reuse.json',JSON.stringify(r,null,2)+'\n')
