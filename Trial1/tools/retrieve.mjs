import {readFileSync} from 'node:fs'
import {bundle} from './out/retrieve.ts'
const rows = p => readFileSync(p,'utf8').trimEnd().split('\n')
const [corpus,queries,writes] = process.argv.slice(2)
console.log(bundle(rows(corpus),rows(queries),rows(writes),3).join('\n'))
