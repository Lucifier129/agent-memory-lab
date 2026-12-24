import {read,question,prompt} from './make.mjs'
import {rollout,score,choose,tree} from './out/study.ts'
import {check} from './out/audit.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
export const load=id=>JSON.parse(read('runs/'+id+'.json'))
export const order=JSON.parse(read('protocol.json')).orders
export function assess(id,leaf){
 const [,b,k,a]=id.match(/^([BC])(\d+)([PTFD])$/),i=+k
 const q=question(b,i,leaf),r=load(id)
 assert.equal(r.leaf,leaf,id)
 assert.equal(r.prompt,prompt(q,a),id)
 assert.ok(check(read('books/'+b+'/source.txt'),q.body,q.key))
 const s=score(r.answer,q.key)
 return {...r,b,i,a,q,...s}
}
export function ranking(report=false){
 const history=[],rows=['round\tbook\tleaf\tPscore\tTscore\tPout\tTout\treward'],branches=['after\tnode\tvisits\tmean\tUCB\tselected']
 for(let i=1;i<=6;i++){
   const leaf=i>4?choose(history,true):''
   if(!['BP','BT','CP','CT'].every(([b,a])=>fs.existsSync('runs/'+b+i+a+'.json')))break
   for(const b of ['B','C']){
     const l=leaf||order[b][i-1],p=assess(b+i+'P',l),t=assess(b+i+'T',l)
     const data=[l,p.ok,t.ok,p.usage.output_tokens,t.usage.output_tokens]
     const trial=rollout(...data)
     rows.push([i,b,...data,trial.reward].join('\t'));history.push(trial)
   }
   if(i>=4) for(const line of tree(history))branches.push([i,line,choose(history,i<6)].join('\t'))
 }
 if(report){
   fs.writeFileSync('results/search.tsv',rows.join('\n')+'\n')
   fs.writeFileSync('results/ucb.tsv',branches.join('\n')+'\n')
 }
 return [history.length/2,choose(history,history.length<12)]
}
if(process.argv[1].endsWith('/rank.mjs'))console.log(...ranking(true))
