import {get,read} from './io.mjs'
import {gold} from './out/oracle.mjs'
import {justify} from './out/receipt.mjs'
import assert from 'node:assert/strict'
const a=get(process.argv[2]),t=read('books/A.tsv').trim().split('\n'),q=a.jobs.trim().split('\n')
assert.deepEqual(JSON.parse(a['evidence.json']),justify(t,q,gold(t,q,a.v)))
console.log('passed',a.id)
