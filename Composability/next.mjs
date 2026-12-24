import fs from 'node:fs'
import {read} from './data.mjs';import {item as test} from './extensions.mjs'
const [dir,number,a,version,leaf]=process.argv.slice(2),i=+number,t=test(i,leaf),d=dir+'/'+i+version+a
if(![0,21,22,23,24,25,26,31,32,33,34,35,36].includes(i)&&!JSON.parse(read('protocol.json')).leaves.includes(leaf))throw Error(leaf)
fs.mkdirSync(d)
const w=d+'/work/'
fs.mkdirSync(w)
fs.cpSync(version+'/'+a,w+'mem',{recursive:true})
for(const f of ['ask','run'])fs.copyFileSync(f,w+f)
for(const f of ['source.txt','wiki.md'])fs.copyFileSync('books/'+t.book+'/'+f,w+f)
fs.copyFileSync(process.env.ROOT+'/packages/lang/bin/ladec-native',w+'ladec')
fs.writeFileSync(d+'/leaf',leaf)
fs.writeFileSync(d+'/prompt',read('reader.txt')+'\n'+t.body)
