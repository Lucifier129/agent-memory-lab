import {get,read,prep,tsv} from './io.mjs'
import {card,lines,confirmation,repeat} from './cases.mjs'
import {gold} from './out/oracle.mjs'
import {grid} from './out/app/controls.mjs'
import {justify} from './out/receipt.mjs'
import assert from 'node:assert/strict'
import {isDeepStrictEqual as eq} from 'node:util'
export const extra=[17,18,19,40,41,42]
export const origin=name=>({E:'M'+name[1],P:'q'+(name[1]==2?11:21)+'F',D:'q'+(name[1]==2?11:21)+'T'})[name[0]]
const [op,p,num,a,l]=process.argv.slice(2)
if(op==='source')process.stdout.write(get(origin(p))['policy.lade'])
if(op==='prep'){
 const {v,b,jobs,base}=card(+num,l,a)
 prep(p,b,v,jobs.join('\n')+'\n',a,'reader',base)
}
if(op==='admit'||op==='audit'){
 const results=['state\torigin\tset\tqueries\texact\tpairs']
 for(let v of [2,3])for(const a of 'DEP'){
  const id=a+v,source=origin(id)
  assert.equal(read('states/'+id+'/policy.lade'),get(source)['policy.lade'])
  const {solve}=await import('./out/admit/'+id+'.mjs')
  const check=(b,jobs,label)=>{
   const t=lines('books/'+b+'.tsv'),expected=justify(t,jobs,gold(t,jobs,v)),actual=justify(t,jobs,solve(t,jobs))
   const ok=expected.filter((x,j)=>eq(x,actual[j])).length
   results.push([id,source,label,jobs.length,ok,actual.reduce((n,x)=>n+x.refs.length/2,0)].join('\t'))
   if(label==='admission')assert.deepEqual(actual,expected)
  }
  check('A',lines('sample.tsv'),'admission')
  if(op==='audit'){
   for(const b of 'ABC')check(b,grid(lines('books/'+b+'.tsv').length),'grid'+b)
   for(const i of [...confirmation,...repeat,...extra]){
    const c=card(i,'large broad',a)
    if(c.v===v&&i!==11&&i!==21)check(c.b,c.jobs,'q'+i)
   }
  }
 }
 if(op==='audit')tsv('admit',results)
 else console.log(results.join('\n'))
}
