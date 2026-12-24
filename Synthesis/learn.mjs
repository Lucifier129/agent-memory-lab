import {load} from './runner.mjs'
import {read,put,task} from './data.mjs'
import {score} from './out/score.mjs'
import {accept} from './out/history.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const d=process.argv[2]
const past=[]
for(let i=1;i<=6;i++)for(const a of ['M','T','D']){
 const j=load(i+a),q=task(i,j.leaf)
 if(score(q,read('books/B/source.txt'),j.answer,[])===5&&!past.includes(j.answer))past.push(j.answer)
}
if(d){
 fs.mkdirSync(d+'/work',{recursive:true});put(d+'/prompt',read('learn.txt'));put(d+'/leaf','learning')
 put(d+'/work/past.txt',past.join('\n'));fs.copyFileSync('guide.md',d+'/work/guide.md')
}else{
 const j=load('learn')
 assert.equal(j.prompt,read('learn.txt'))
 const h=accept(past,j.answer)
 put('history.txt',h.join('\n')+'\n');put('results/past.txt',past.join('\n')+'\n');console.log('Accepted',h)
}
