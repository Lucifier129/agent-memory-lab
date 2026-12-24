import {solve} from './out/policy.ts'
import {justify} from './receipt.mjs'
import fs from 'node:fs'
const lines=p=>fs.readFileSync(p,'utf8').split('\n').filter(Boolean)
const turns=lines('turns.tsv'),jobs=lines('jobs.tsv')
const ev=justify(turns,jobs,solve([...turns],[...jobs]))
fs.writeFileSync('evidence.json',JSON.stringify(ev,null,2)+'\n')
console.log('evidence.json',ev.length,'rows',ev.map(e=>e.refs.length/2).join(' '))
