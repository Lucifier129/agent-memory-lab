import {readFileSync} from 'node:fs'
import {show} from './out/engine.ts'
const get=f=>readFileSync(f,'utf8').trimEnd()
console.log(show(get('arm'),get('wiki.md'),JSON.parse(get('queries.json'))))
