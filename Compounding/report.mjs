import {assess,ranking,load,order} from './rank.mjs'
import {read} from './make.mjs'
import {tables,paired,reused} from './out/measures.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const [n,chosen]=ranking(true),partial=process.argv.includes('--partial')
if(!partial)assert.equal(n,6)
const rows=[],details=['id\trow\tgold\tprediction\tok'], audit=['id\tloadedLade\tretainedLade\tcalledPriorFunctions\tinvocations\tqueryBytes\ttextBytes\tmoduleBytes\tstdoutBytes\tfailedCommands\tretryWarnings']
const out=(name,lines)=>fs.writeFileSync('results/'+name+'.tsv',lines.join('\n')+'\n')
const bytes=Buffer.byteLength
const code=m=>Object.entries(m).filter(([k])=>k.endsWith('.lade')).map(([,s])=>s).join('\n')
const mods=m=>Object.keys(m).filter(k=>k.endsWith('.lade')).join(',')
function add(r,b,i,a,prev={}){
 const {usage:u,id,events}=r
 const calls=events.filter(e=>e.type==='command_execution'),run=calls.filter(c=>c.command.includes('./run')&&c.exit_code===0)
 const reuse=reused(code(prev),code(r.mem),r.query,run.map(x=>x.command),run.map(x=>x.aggregated_output))
 const text=Object.entries(r.mem).filter(([f])=>!f.endsWith('.lade')).map(([,s])=>s).join('')
 const stdout=calls.map(x=>x.aggregated_output).join('')
 audit.push([id,mods(prev),mods(r.mem),reuse,run.length,bytes(r.query),bytes(text),bytes(code(r.mem)),bytes(stdout),calls.filter(c=>c.exit_code!==0).length,r.retries].join('\t'))
 if(a==='T'||a==='F')assert.equal(mods(r.mem),'')
 if(i)r.q.key.forEach((gold,j)=>details.push([id,j,gold,r.normalized[j]??'',gold===r.normalized[j]].join('\t')))
 rows.push({b,i,a,exact:r.ok??0,out:u.output_tokens,inputs:u.input_tokens,uncached:u.input_tokens-u.cached_input_tokens,ms:r.end-r.start,think:u.reasoning_output_tokens,calls:calls.length,reuse,leaf:r.leaf})
}
for(const b of ['B','C']){
 const author=load('build'+b)
 assert.equal(author.prompt,read('author.txt'))
 assert.equal(author.mem['index.md'],read('books/'+b+'/mem/index.md'))
 add(author,b,0,'build')
 for(let i=1;i<=11;i++){
   const leaf=i<=4?order[b][i-1]:i<=6?(i<=n?load(b+i+'P').leaf:null):i===11?'mix':chosen
   if(!leaf)continue
   for(const a of ['P','T',...([2,4,7,8,9,10,11].includes(i)?['F']:[]),...([7,10].includes(i)?['D']:[])]){
     const id=b+i+a
     if(partial&&!fs.existsSync('runs/'+id+'.json'))continue
     const r=assess(id,leaf)
     const prior=i===1||a==='F'?author:load(b+(i-1)+(a==='D'?'P':a))
     assert.ok(prior.end<=r.start)
     const prev=Object.fromEntries(Object.entries(prior.mem).filter(([k])=>a!=='D'||!k.endsWith('.lade')))
     add(r,b,i,a,prev)
   }
 }
}
if(!partial)assert.equal(rows.length,64)
out('sessions',[Object.keys(rows[0]).join('\t'),...rows.map(r=>Object.values(r).join('\t'))])
out('audit',audit);out('items',details);out('pairs',paired(rows));out('totals',tables(rows))
