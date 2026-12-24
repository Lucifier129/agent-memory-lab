import {readFileSync} from 'node:fs'
import {rendered} from './out/reader.ts'
const read=f=>readFileSync(f,'utf8').trimEnd()
const {history,tasks}=JSON.parse(read('input.json'))
console.log(rendered(read('arm'),history,tasks,read('wiki.md')))
