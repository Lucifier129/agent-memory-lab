import {trace} from './out/trace.ts'
import {readFileSync,writeFileSync} from 'node:fs'
const lines=f=>readFileSync(f,'utf8').trimEnd().split('\n')
const rows=[['stage','batch','arm','id','expected','actual','first_blocked','operation','raw_tree','raw_earth','raw_spent','reachable']]
for(const r of lines('items.tsv').slice(1)){
  const [s,i,a,id,key,ans]=r.split('\t')
  if(key===ans)continue
  const detail=trace(lines('eval/'+i+'.tsv').find(q=>q.startsWith(id+'\t')))
  const first=detail.slice(1).find(t=>t.endsWith('false'))
  rows.push([s,i,a,id,key,ans,first??'-\t-\t-\t-\t-\t-'])
}
writeFileSync('errors.tsv',rows.map(r=>r.join('\t')).join('\n')+'\n')
writeFileSync('case-8-D107.tsv',trace(lines('eval/8.tsv').find(r=>r.startsWith('D107\t'))).join('\n')+'\n')
import {swapped} from './out/trace.ts'
import {judge} from './out/chain.ts'
import {control} from './out/score.ts'
import {read} from './out/read.ts'
import assert from 'node:assert/strict'
const q=lines('eval/8.tsv').find(x=>x.startsWith('D107\t'))
const counter=swapped(q)
assert.equal(read('E',[q]),read('E',[counter]))
assert.notEqual(read('C',[q]),read('C',[counter]))
assert.deepEqual([judge(q),judge(counter)],['X','Y'])
assert.deepEqual([control(q),control(counter)],['X','Y'])
writeFileSync('case-8-swapped.tsv',trace(counter).join('\n')+'\n')
