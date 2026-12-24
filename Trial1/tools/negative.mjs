import {negateOutput} from './out/mutate.ts'
import {readFileSync,readdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const [lean,dir]=process.argv.slice(2)
const run=input=>spawnSync(lean,['--stdin'],{input,encoding:'utf8',timeout:30000})
const cases=readdirSync(dir).filter(x=>x.endsWith('.lean')).sort()
let count=0
console.log('case\twellTypedBoolean\tcontradictionRejected')
for(const file of cases){
  const src=readFileSync(dir+'/'+file,'utf8')
  if(!src.includes('theorem checked_'))continue
  const flipped=negateOutput(src)
  const sig=run(flipped.split('example :')[0])
  assert.equal(sig.status,0,sig.stdout)
  const negative=run(flipped)
  assert.equal(negative.status,1,negative.stdout)
  assert.match(negative.stdout+negative.stderr,/decide.*failed|is false|expected type.*true|failed to prove/i)
  console.log(file.split('.')[0]+'\tyes\tyes')
  count++
}
assert.equal(count,28)
