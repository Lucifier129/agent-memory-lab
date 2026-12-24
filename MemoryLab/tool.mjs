import {demonstrate,query} from './out/tool.ts'
import {kernel,lockIndex} from './adapter.mjs'
import {readFileSync} from 'node:fs'
const [op,...args]=process.argv.slice(2)
if(op==='select'&&args.length===4) console.log(demonstrate(kernel,args[0],+args[1],+args[2],+args[3],lockIndex))
else if(op==='role'&&args.length===3)console.log(query(readFileSync(args[2],'utf8').trim().split(/\r?\n/).filter(Boolean),args[0],+args[1]))
else console.log('node tool.mjs select tail 256 39 64\nnode tool.mjs role K01 2 readers/demo.txt')
