import {test,read,plan} from './data.mjs'
import {score,update,tree,select} from './out/search.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
export const agents=['D','S','T']
export const load=id=>JSON.parse(read('runs/'+id+'.json'))
export const write=(name,rows)=>fs.writeFileSync('results/'+name+'.tsv',rows.join('\n')+'\n')
export function route(){
 const trials=[],steps=['i\tleaf\tDrows\tSrows\tTrows\tDout\tSout\tTout\treward\tnext'],nodes=['after\tnode\tn\tmean\tucb\tchoice']
 for(const i of plan.explore){
  const leaf=select(trials,plan.leaves)
  if(!agents.every(a=>fs.existsSync('runs/'+i+'base'+a+'.json')))break
  const q=test(i,leaf)
  const jobs=agents.map(a=>load(i+'base'+a))
  for(const j of jobs){
    assert.equal(j.leaf,leaf)
    assert.equal(j.prompt,read('reader.txt')+'\n'+q.body)
  }
  const acc=jobs.map(j=>score(j.answer,q.key)),out=jobs.map(j=>j.usage.output_tokens)
  const r=update(leaf,acc,out)
  trials.push(r)
  steps.push([i,leaf,...acc,...out,r.reward,select(trials,plan.leaves)].join('\t'))
  if(i>=4)nodes.push(...tree(trials,plan.leaves))
 }
 write('explore',steps);write('tree',nodes)
 return [trials.length,select(trials,plan.leaves)]
}
if(process.argv[1].endsWith('/search.mjs'))console.log(...route())
