import {load} from './rank.mjs'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
const h=s=>createHash('sha256').update(s).digest('hex')
const seen=new Map(),rows=['book\tarm\tafter\tmoduleState\ttextState\tmoduleSHA256\ttextSHA256']
for(const b of ['B','C'])for(const a of ['P','T'])for(let i=0;i<=11;i++){
 const m=load(i===0?'build'+b:b+i+a).mem
 const digest=code=>{const items=Object.entries(m).filter(([k])=>k.endsWith('.lade')===code);return items.length?h(JSON.stringify(items)):'-'}
 const x=digest(true),y=digest(false)
 for(const k of [x,y]) if(k!=='-'&&!seen.has(k))seen.set(k,b+i+a)
 rows.push([b,a,i,seen.get(x)||'-',seen.get(y),x,y].join('\t'))
}
fs.writeFileSync('results/states.tsv',rows.join('\n')+'\n')
