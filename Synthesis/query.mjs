// No reference answers are used by the search API.
import {read,task} from './data.mjs'
import {bag,discover} from './out/bag.mjs'
import {discover as permute} from './out/order.mjs'
import {cli} from './out/engine.mjs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
const plans=()=>readFileSync(new URL('./plans.txt',import.meta.url),'utf8')
export function synthesize(b,examples,method='P'){
 if(!/^[0-9]{1,6}$/.test(b)||!['D','P'].includes(method))throw Error('Expected 1..6 actions and D or P')
 if(method==='D'&&!/^[01][23][45][6789]{1,2}$/.test(bag(b)))throw Error('Indexed plans require A,C,rank once and 1..2 windows')
 if(!Array.isArray(examples)||!examples.length||!examples.every(e=>[e.a,e.b,e.c,e.y].every(s=>typeof s==='string'&&/^[01]+$/.test(s)&&s.length===e.a.length)))throw Error('Each example requires a,b,c,y of equal bit length')
 return method==='D'?discover(bag(b),examples,plans()):permute(bag(b),examples)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [id,arm,op,...rest]=process.argv.slice(2)
 if(id==='custom'){
  const x=JSON.parse(read(op));console.log(synthesize(x.bag,x.examples,arm).join('\n'))
 }else{
  process.chdir(fileURLToPath(new URL('.',import.meta.url)))
  if(![11,12,13,14,15,16].includes(+id))throw Error('node query.mjs 11 D find | node query.mjs 11 P run "B ..." | node query.mjs custom P input.json')
  const t=task(+id,'two rich'),b=bag(t.code)
  if(op==='find')console.log(synthesize(b,t.examples,arm).join('\n'))
  else if(op==='input')console.log(JSON.stringify({bag:b,examples:t.examples},null,2))
  else console.log(cli(read('books/'+t.book+'/source.txt'),t.publicText,'',[],[op,...rest],'manual'))
 }
}
