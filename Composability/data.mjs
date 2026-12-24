import fs from 'node:fs'
import {makeTest} from './out/cases.ts'
export const read=p=>fs.readFileSync(p,'utf8')
export const plan=JSON.parse(read('protocol.json'))
export const files=p=>Object.fromEntries(fs.readdirSync(p).sort().map(k=>[k,read(p+'/'+k)]))
export function test(i,leaf){
 const dir='books/'+(i<10||i%2?'B':'C')+'/'
 return makeTest(i,leaf,read('question.txt'),read(dir+'source.txt'),read(dir+'terms.txt'))
}
