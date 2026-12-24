import {specialized,small} from './out/Equivalence.mjs'
import {item} from './extensions.mjs'
import {read} from './data.mjs'
import {write} from './search.mjs'
import assert from 'node:assert/strict'
for(const i of [31,32,33,34,35,36]){
 const t=item(i,'rank')
 for(let k=0;k<t.rows.length;k++){
  const ids=specialized(read('books/'+t.book+'/source.txt'),t.lo,t.hi,t.shape,t.rows[k].split(' '))
  assert.equal(ids.join(' '),t.witnesses[k])
 }
}
write('equivalence',small())
