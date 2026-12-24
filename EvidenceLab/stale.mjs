import {readFileSync} from 'node:fs'
import {faulty} from './out/fault.ts'
const get=f=>readFileSync(f,'utf8').trimEnd()
console.log(faulty(get('wiki.md'),JSON.parse(get('queries.json'))))
