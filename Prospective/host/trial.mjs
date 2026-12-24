import fs from 'node:fs'
import {decode} from './input.mjs'
const read=p=>fs.readFileSync(p,'utf8').split('\n').filter(Boolean)
const t=Number(read('scan')[0])
const raw=fs.existsSync('policy.lade')?(await import('./out/policy.ts')).solve(read('peaks.tsv'),t):read('fixed.tsv')
const entries=decode(raw)
console.log(JSON.stringify(entries.map(({__typename,...x})=>x)).slice(0,700))
