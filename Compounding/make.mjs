import {task} from './out/tasks.ts'
import fs from 'node:fs'
export const read=f=>fs.readFileSync(f,'utf8')
export const question=(b,i,l)=>task(+i,l,read('prompt.txt'),...['events.tsv','terms.txt','source.txt'].map(f=>read('books/'+b+'/'+f)))
export const prompt=(q,arm)=>[read('help.txt'),read((arm=='P'||arm=='D'?'P':'T')+'.txt'),q.body].join('\n')
