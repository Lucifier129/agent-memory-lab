import {read,put,python,J,stream} from './io.mjs'
import {execFileSync} from 'node:child_process'
import {rows} from './out/input.mjs'
import {restrict} from './out/support.mjs'
import {overall} from './out/external.mjs'
import assert from 'node:assert/strict'
const a=execFileSync(process.env.PY||J+'/env/bin/python',['host/external.py',process.env.ARCHIVE||J+'/cl'],{maxBuffer:1e8,encoding:'utf8'}).trim().split('\n').map(JSON.parse)
assert(a.length>0)
const tests=[],done=[],skips=[],sequences=Array.from({length:5},(_,i)=>rows(stream(i).map(x=>x.prompt)).join('\n'))
for(const x of a){
 const {system,idx,phase}=x
 const reject=reason=>skips.push([system,phase,idx,reason].join('\t'))
 if(x.length!==90||x.scores.length!==90){reject('incomplete');continue}
 const i=sequences.indexOf(rows(x.prompts).join('\n'))
 if(i<0){reject('unmatched sequence');continue}
 const ys=x.answers.map((q,j)=>q&&({transmitters:restrict(q.transmitters,rows(x.prompts.slice(0,j+1)))}))
 for(const answers of [x.answers,ys])tests.push(JSON.stringify([i,answers]))
 done.push({...x,i,changed:ys.filter((y,j)=>y&&y.transmitters.length!==x.answers[j].transmitters.length).length})
}
const scores=tests.length?python(['host/bulk.py'],tests.join('\n')+'\n').trim().split('\n').map(JSON.parse):[]
const rs=[]
for(const [j,x] of done.entries()){
 const {system,phase,idx,changed}=x
 const a=scores[j*2],b=scores[j*2+1]
 if(a.rewards.some((r,k)=>r!==x.scores[k])||Math.abs(a.score-x.score)>1e-6){
  skips.push([system,phase,idx,'score mismatch',a.score,x.score].join('\t'));continue
 }
 rs.push({system,phase,idx,raw:a.score,filtered:b.score,changed,better:a.rewards.filter((r,k)=>r<b.rewards[k]).length,worse:a.rewards.filter((r,k)=>r>b.rewards[k]).length})
}
put('results/external.tsv',overall(rs,[...new Set(a.map(x=>x.system))]).join('\n')+'\n')
put('results/exclusions.tsv',['system\tphase\tindex\treason\treplay\tarchived',...skips].join('\n')+'\n')
console.log({total:a.length,matched:rs.length,excluded:skips.length})
