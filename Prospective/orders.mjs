import {stream,put,sha} from './io.mjs'
import {rows} from './out/input.mjs'
import assert from 'node:assert/strict'
const info=[]
for(let i=0;i<10;i++){
 const s=stream(i).map(x=>rows([x.prompt]).join('|'))
 const phases=[0,30,60].map(p=>sha(s.slice(p,p+30).sort().join('\n')))
 info.push([i,sha(s.join('\n')),...phases])
}
assert.equal(new Set(info.map(x=>x[1])).size,10)
for(let j=2;j<5;j++)assert.equal(new Set(info.map(x=>x[j])).size,1)
put('results/orders.tsv',['order\tsequenceHash\tstage1Multiset\tstage2Multiset\tstage3Multiset',...info.map(x=>x.join('\t'))].join('\n')+'\n')
