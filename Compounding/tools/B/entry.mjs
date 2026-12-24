import {main} from './compiled/cli.ts'
import {readFileSync} from 'node:fs'
export function query(args) {
 return main(readFileSync(new URL('source.txt',import.meta.url),'utf8'),args)
}
