import {readFileSync} from 'node:fs'
import {read} from './out/read.ts'
const txt=f=>readFileSync(f,'utf8').trimEnd()
console.log(read(txt('arm'),txt('rows').split('\n')))
