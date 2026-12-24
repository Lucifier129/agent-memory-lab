import {kernel} from './adapter.mjs'
import {successive} from './out/sequence.ts'
import {writeFileSync} from 'node:fs'
const rows=['arm\tversion\tedit\tids\tlabels\tchecked\tdependent\treused\tmissed\twrong\tchanges\tjoint']
for (const m of ['F','K','D'])rows.push(...successive(kernel,m))
writeFileSync('results/sequence.tsv',rows.join('\n')+'\n')
console.log('consecutive edits checked:',rows.length-1)
