import {task,read,put,leaves} from './data.mjs'
import {probe,audit,summary,paired,unsafeCounts} from './out/diagnose.mjs'
import {pool,indexed,expand,candidates} from './out/engine.mjs'
import {pieces} from './out/core.mjs'
import {score} from './out/score.mjs'
import {bag,discover} from './out/bag.mjs'
import {discover as learned} from './out/order.mjs'
import assert from 'node:assert/strict'
const save=(k,rows)=>put('results/'+k+'.tsv',rows.join('\n')+'\n')
const plans=read('plans.txt'),h=read('history.txt').trim().split('\n').filter(Boolean)
const pools={}
const counts=['windows\tordinaryNodes\tguardNodes\tordinaryLeaves\tindexedPlans']
for(const w of [1,2]){
 const a=pool(w,false),b=pool(w,true),d=indexed(w,plans)
 assert.deepEqual(a.codes,b.codes);assert.deepEqual(d,b.codes)
 assert.equal(new Set(d).size,d.length)
 counts.push([w,a.visits,b.visits,10**(w+3),d.length].join('\t'));pools[w]=d
}
const fixed=[],rows=[],keys=['task\tleaf\tbook\tprogram\tterms\tsupport'],parity=['i\tleaf\tbag\tpermutations\tmatches\tprograms']
for(const i of [1,2,3,4,5,6,11,12,13,14,15,16])for(const l of leaves){
 const t=task(i,l),raw=read('books/'+t.book+'/source.txt'),codes=pools[t.code.length-3]
 assert.equal(score(t,raw,pieces(t.code),[]),5)
 const m=probe(t,raw,codes)
 if(l.endsWith("rich"))fixed.push(paired(t,raw,codes))
 rows.push(m);keys.push(...audit(t,raw))
 const plain=candidates(t.examples,codes,[]),warm=candidates(t.examples,codes,h).map(x=>expand(x,h))
 assert.deepEqual(warm.sort(),plain.sort())
 const b=bag(t.code),x=discover(b,t.examples,plans),y=learned(b,t.examples)
 assert.deepEqual(x,y);assert.ok(x.includes(pieces(t.code)))
 parity.push([i,l,b,learned(b,[]).length,x.length,x.join('; ')].join('\t'))
}
save('ambiguity',['i\tbook\tleaf\tcode\tmatches\tfalseMatches\tfirstWrong\tprobePartitions\tremaining\tfalseRemaining\tprobeABC\tlabel\twrongProgram',...rows.map(r=>r.join('\t'))])
save('ambiguityTotals',summary(rows));save('support',keys);save('parity',parity);save('nodes',counts)
console.log('Audited',rows.length,'cases,',keys.length-1,'complete support sets.')
save('fixedEvidence',['task\tbook\tleaf\tcode\twrong1\twrong2\twrong3\twrongFixed\twrongSelected\tprobeId\tpartitions',...fixed.map(r=>r.join('\t'))])
save('fixedTotals',unsafeCounts(fixed))
