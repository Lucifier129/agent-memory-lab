import {readFileSync,writeFileSync} from 'node:fs'
import {mechanical,coverage} from './out/machine.ts'
import assert from 'node:assert/strict'
const a=process.argv[2]
const read=p=>readFileSync(a+'/'+p,'utf8').trimEnd()
const lines=p=>read(p).split('\n')
const records=[]
for (const suffix of ['', 'L']) {
  let prior
  for (const g of 'CTVP') {
    const outputs = lines('results/raw/'+g+'1'+suffix+'.execution')
    assert.deepEqual(outputs,lines('results/raw/'+g+'2'+suffix+'.execution'))
    if(prior) { assert.equal(outputs.length,prior.length); outputs.forEach((s,i)=>assert(s.startsWith(prior[i]))) }
    prior=outputs
  }
  records.push(...prior.slice(1))
}
const table=mechanical([...lines('eval/keyM.tsv'),...lines('eval/keyL.tsv')],records)
writeFileSync(a+'/results/machine.tsv',table.join('\n')+'\n')
const refs=['group\tid\tall_required_ids_available']
for(const g of 'NRWFCTVP') refs.push(...coverage(lines('eval/gold.tsv'),read('packets/'+g+'.txt'),g))
writeFileSync(a+'/results/availability.tsv',refs.join('\n')+'\n')
import {matchedRoutes} from './out/machine.ts'
const control=matchedRoutes([...lines('eval/writes.tsv'),...lines('eval/long.tsv')],table)
writeFileSync(a+'/results/matched-rules.tsv',control.join('\n')+'\n')
