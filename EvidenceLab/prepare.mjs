import {trial,article,oracle,byPath,show} from './out/engine.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const [d,round,family,depth,other]=process.argv.slice(2)
const i=Number(round),book=i<30?'A':i%2?'B':'C',seed=11383+i*173
const wiki=fs.readFileSync('books/'+book+'/wiki.md','utf8').trimEnd()
const qs=trial(seed,family,depth)
assert.equal(article(wiki).actors.length,15)
for(const q of qs)assert.equal(oracle(q,false),byPath(q))
assert.equal(qs.filter(q=>oracle(q,false)<0).length,4)
const base=d+'/r'+round
fs.mkdirSync(base)
fs.writeFileSync(base+'/inputs.json',JSON.stringify({i,book,seed,family,depth,other,qs},null,2))
for(const arm of [other,'C']){
 fs.mkdirSync(base+'/'+arm+'/out',{recursive:true})
 fs.copyFileSync('out/engine.ts',base+'/'+arm+'/out/engine.ts')
 fs.copyFileSync('read.mjs',base+'/'+arm+'/read.mjs')
 fs.copyFileSync('task.txt',base+'/'+arm+'.prompt')
 fs.writeFileSync(base+'/'+arm+'/arm',arm)
 fs.writeFileSync(base+'/'+arm+'/wiki.md',wiki)
 fs.writeFileSync(base+'/'+arm+'/queries.json',JSON.stringify(qs))
}
