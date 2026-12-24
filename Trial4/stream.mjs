import {kernel} from './adapter.mjs'
import {session} from './out/sequence.ts'
import {writeFileSync} from 'node:fs'
const rows=['round\tmode\tchecked\tindex_ns\tupdates_ns\twith_index_ns']
for(const m of 'FKD')session(kernel,m)
for(let i=0;i<9;i++){
 for(const m of ['FKD','KDF','DFK'][i%3])rows.push((i+1)+'\t'+session(kernel,m))
}
writeFileSync('results/stream.tsv',rows.join('\n')+'\n')
