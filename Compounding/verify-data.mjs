import fs from 'node:fs'
import assert from 'node:assert/strict'
import {read} from './make.mjs'
import {gate,ledger} from './out/verdict.ts'
import {plot} from './out/plot.ts'
const write=(f,rows)=>fs.writeFileSync('results/'+f+'.tsv',rows.join('\n')+'\n')
const rows=['id\tgroup\tinput\toutput\tuncached\treasoning']
const valid=fs.readdirSync('runs').filter(f=>f.endsWith('.json'))
assert.equal(valid.length,96)
for(const dir of ['runs','excluded']){
 for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.json')).sort()){
   const r=JSON.parse(read(dir+'/'+f)),id=r.id,u=r.usage
   assert.equal(f,id+'.json')
   const group=dir==='excluded'?'excluded':id.startsWith('build')?'author':id.startsWith('edit')?'consolidate':id.startsWith('g')?'packaged':id.startsWith('h')?'fork':id.at(-1)
   if(group!=='excluded')assert.ok(u&&r.end>r.start)
   else if(id==='interrupted')assert.equal(r.answer,null)
   else assert.equal(r.leaf,'0.7021733042425027')
   rows.push([id,group,...(u?[u.input_tokens,u.output_tokens,u.input_tokens-u.cached_input_tokens,u.reasoning_output_tokens]:['','','',''])].join('\t'))
 }
}
write('usage',rows);write('costs',ledger(rows.join('\n')))
write('gate',gate(read('results/totals.tsv'),read('results/pairs.tsv')))
fs.writeFileSync('results/cost.svg',plot(read('results/by-depth.tsv'),read('results/pairs.tsv')))
