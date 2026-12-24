import fs from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'
import {expand} from './sql.mjs'
const [op,x,...args]=process.argv.slice(2)
let value=[x,...args].join(' '),file=''
if(op==='QUERY'&&x.startsWith('@')){
 file=x.slice(1)
 if(!/^[a-zA-Z0-9_-]+\.sql$/.test(file))throw Error('use @name.sql')
 value=expand(fs.readFileSync(file,'utf8'),args)
}
fs.writeFileSync('sending',JSON.stringify({op,value,file,ts:Date.now()}))
fs.renameSync('sending','question')
for(let j=0;j<1500;j++){
 if(fs.existsSync('response')){
  console.log(fs.readFileSync('response','utf8'))
  fs.unlinkSync('response')
  process.exit()
 }
 await delay(75)
}
throw Error('No reply')
