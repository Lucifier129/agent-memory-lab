import {load} from './rank.mjs'
import fs from 'node:fs'
for(const b of ['B','C']){
 const base='tools/'+b
 fs.mkdirSync(base+'/mem',{recursive:true})
 const record=load('edit'+b+'P')
 for(const [key,v] of Object.entries(record.mem)){
   if(!/^[a-zA-Z0-9_-]+\.(md|lade|tsv)$/.test(key))throw Error(key)
   fs.writeFileSync(base+'/mem/'+key,v)
 }
 fs.copyFileSync('books/'+b+'/source.txt',base+'/source.txt')
 fs.writeFileSync(base+'/entry.mjs',`import {main} from './compiled/cli.ts'
import {readFileSync} from 'node:fs'
export function query(args) {
 return main(readFileSync(new URL('source.txt',import.meta.url),'utf8'),args)
}
`)
}
