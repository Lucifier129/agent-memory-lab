import fs from 'node:fs'
import {make,enumerate} from './out/index.mjs'
export const read=p=>fs.readFileSync(p,'utf8')
export const put=(p,s)=>fs.writeFileSync(p,s)
export const json=p=>JSON.parse(read(p))
export const leaves=['small light','large dense','small dense','large light']
export const raw=b=>read('books/'+b+'.txt')
export const task=(i,l)=>make(raw(i<10?'A':i%2?'B':'C'),i,l)
export function save(name,rows){put('results/'+name+'.tsv',rows.join('\n')+'\n')}
