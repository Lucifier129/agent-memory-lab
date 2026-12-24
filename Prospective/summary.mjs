import {overview,stages,clockLine} from './out/report.mjs'
import {J,read,put,json,stream} from './io.mjs'
import {rows} from './out/input.mjs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const parse=p=>{const [cols,...lines]=read('results/test_'+p+'.tsv').trim().split('\n').map(l=>l.split('\t'));return lines.map(xs=>Object.fromEntries(cols.map((k,j)=>[k,isNaN(+xs[j])?xs[j]:+xs[j]])))}
const scores=parse('scores'),obs=parse('scans')
put('results/summary.tsv',overview(scores).join('\n')+'\n')
put('results/by_stage.tsv',stages(obs).join('\n')+'\n')
const timing=json('results/test_timings.json'),extra=[],original=[]
for(const r of scores.filter(x=>x.label==='rule')){
 const {i,k}=r
 const path=j=>'runs/'+i+(j?'B':'S')+j+'.json'
 for(let j=0;j<k;j++)original.push(json(path(j)).ms)
 if(k===6)continue
 const final=json(path(k-1))
 const seq=stream(i),t=15*k+1
 if(final.error)continue
 const start=performance.now()
 const inputs=seq.slice(t-1).map((_,n)=>rows(seq.slice(0,t+n).map(x=>x.prompt)))
 const out=JSON.parse(execFileSync(process.execPath,[process.cwd()+'/host/execute.mjs',String(t)],{input:JSON.stringify(inputs),encoding:'utf8',cwd:J+'/prospective/'+final.id,timeout:60000}))
 extra.push(performance.now()-start)
 assert.equal(out.length,inputs.length)
}
put('results/time.tsv',clockLine(timing.controller,extra,original)+'\n')
import {suffix} from './out/suffix.mjs'
put('results/suffix.tsv',suffix(obs).join('\n')+'\n')
