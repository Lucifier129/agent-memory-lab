import {expression,verifyRun,interchanged} from './out/audit.ts'
import {read,plan} from './data.mjs'
import {item} from './extensions.mjs'
import {route,write} from './search.mjs'
import {query} from './query.mjs'
import assert from 'node:assert/strict'
const [n,selection]=route()
assert.equal(n,6)
const rows=['task\tbook\tleaf\tshape\tlo\thi\tprogram\trow\tgold\tsupport']
const ids=[0,...plan.explore,...plan.confirm,...plan.growth,30,...JSON.parse(read('extra.json')).ids]
for(const i of ids){
 const leaf=i>=30?'rank':i>=20||i===0?'count':i>10?selection:JSON.parse(read('runs/'+i+'baseD.json')).leaf
 const q=item(i,leaf),expr=expression(q)
 const cmd=['ids',String(q.lo),String(q.hi),expr,...q.rows]
 for(const v of i>=30?['rank']:['base','count','rank']){
  const result=await query(q.book,v,'D',cmd)
  assert.ok(verifyRun(q,result),i+' '+v+' '+expr+' '+result.slice(0,170))
 }
 q.key.forEach((a,k)=>rows.push([i,q.book,leaf,q.shape,q.lo,q.hi,expr,k+1,a,q.witnesses[k]].join('\t')))
}
write('key',rows)
console.log('Verified complete block sets of',rows.length-1,'rows.')
const order=['task\tbook\trow\tterms\tintended\tinterchanged\toriginal\talternative\tchanged']
for (const i of [31,32,33,34,35,36]) {
 const q=item(i,'rank'),expr=expression(q)
 const alt=interchanged(q)
 const stats=async e=>(await query(q.book,'rank','D',['stat',String(q.lo),String(q.hi),e,...q.rows])).trim().split('\n').map(row=>row.trim().replace(/\s+/g,' '))
 const x=await stats(expr),y=await stats(alt)
 assert.deepEqual(x,q.key);assert.equal(y.length,5)
 q.rows.forEach((r,k)=>order.push([i,q.book,k+1,r,expr,alt,x[k],y[k],x[k]!==y[k]].join('\t')))
}
write('order',order)
