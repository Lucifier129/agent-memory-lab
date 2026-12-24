import {data} from './dataset.mjs'
import {build,inspect} from './out/diagnose.mjs'
import fs from 'node:fs'
const rows=[]
for(let i of [1,2,3,5,6,7]){
 const x=data[i],m=build(x.context.split('\n'),'code',0)
 const prior=new Set(data[i<4?0:4].questions)
 for(let j=0;j<100;j++){
  const q=x.questions[j]
  rows.push({i,j,fromIndex:data[i<4?0:4].questions.indexOf(q),repeat:prior.has(q),candidates:i<4?inspect(m,q):[]})
 }
}
fs.writeFileSync('reach.json',JSON.stringify(rows))
