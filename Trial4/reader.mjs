import {kernel} from './adapter.mjs'
import {query} from './out/reader.ts'
import {readFileSync} from 'node:fs'
console.log(query(kernel,readFileSync('mode','utf8').trim(),false).join('\n'))
