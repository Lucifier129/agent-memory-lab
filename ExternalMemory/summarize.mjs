import {read,put} from './io.mjs'
import {paired} from './out/summary.mjs'
const table=p=>{
 const [header,...lines]=read(p).trim().split('\n').map(s=>s.split('\t'))
 return lines.map(v=>Object.fromEntries(header.map((k,i)=>[k,isNaN(+v[i])?v[i]:+v[i]])))
}
for(const d of process.argv.slice(2)){
 const obs=table(d+'/steps.tsv').filter(x=>x.phase==='primary')
 const costs=table(d+'/sessions.tsv')
 put(d+'/paired.tsv',paired(obs,costs,d==='subset'?3:6).join('\n')+'\n')
}
