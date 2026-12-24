import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {branches, interval} from './Branches.ts'
import {Sample, experiment} from './Visibility.ts'

const [source, wasm] = process.argv.slice(2)
const {loadRules} = await import(pathToFileURL(source + '/game/engine/rules.js'))
const replay = await loadRules(readFileSync(wasm).toString('base64'))
assert.equal(replay([{at:'27.5.3', code:null}]).conflict.at, '31.5.4')
const samples = branches().map(({name, edits}) => {
  const r = replay(edits.map(({at, code}) => ({at, code:code ?? null})))
  assert.equal(r.passed, true, name)
  assert.equal(r.deltas.length, 1331)
  const d = r.deltas
  const observed = [interval(d[157],d[162]),interval(d[321],d[368]),interval(d[707],d[740])]
  assert.equal(observed.join('/'), name)
  return Sample({gold:name.split('/')[1], end:JSON.stringify(r.end), steps:r.steps,
    trace:d.map(op => JSON.stringify(op)), source:r.source})
})
assert.equal(samples.length,64)
const results = experiment(samples)
console.table(results, ['view','groups','forcedChoice','unambiguous','total'])
assert.deepEqual(experiment(samples.toReversed()), results)
