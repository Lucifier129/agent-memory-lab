import fs from 'node:fs'
import {decode} from '../out/input.mjs'
const t=Number(process.argv[2])
const solve=fs.existsSync('policy.lade')?(await import(process.cwd()+'/out/policy.ts')).solve:()=>fs.readFileSync('fixed.tsv','utf8').split('\n').filter(Boolean)
let out=[]
for(const prefix of JSON.parse(fs.readFileSync(0,'utf8'))){
 try{out.push({transmitters:decode(solve(prefix,t+out.length)).map(({__typename,...x})=>x)})}
 catch{out.push(null)}
}
console.log(JSON.stringify(out))
