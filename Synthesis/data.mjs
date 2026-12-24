import fs from 'node:fs'
import {make} from './out/cases.mjs'
export const read=p=>fs.readFileSync(p,'utf8')
export const put=(p,s)=>fs.writeFileSync(p,s)
export const leaves=['one few','two rich','one rich','two few']
export function task(i,l) {
 const b=i<10||i%2?'B':'C'
 return make(i,l,b,read('books/'+b+'/source.txt'),read('books/'+b+'/terms.txt'))
}
