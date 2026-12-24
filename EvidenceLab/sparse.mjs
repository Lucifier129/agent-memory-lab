import {readFileSync} from 'node:fs'
import {sparse} from './out/sparse.ts'
const get=f=>readFileSync(f,'utf8').trimEnd()
console.log(sparse(Number(get('round')),get('wiki.md'),JSON.parse(get('queries.json'))))
