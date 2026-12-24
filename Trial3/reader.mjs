import {kernel} from './adapter.mjs'
import {queries} from './out/reader.ts'
import {readFileSync} from 'node:fs'
console.log(queries(kernel,readFileSync('mode','utf8').trim(),'questions').join('\n'))
