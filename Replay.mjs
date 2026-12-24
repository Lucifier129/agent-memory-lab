// Run via check.sh. Only the upstream Rust/Wasm engine decides whether a branch passes.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {branches, interval} from './Branches.ts'

const [source, binary] = process.argv.slice(2)
const {loadRules} = await import(pathToFileURL(source + '/game/engine/rules.js'))
const replay = await loadRules(readFileSync(binary).toString('base64'))
const canon = replay([])
assert.equal(canon.steps, 1331)
const one = replay([{at:'27.5.3',code:null}])
assert.equal(one.passed,false)
assert.equal(one.conflict.at,'31.5.4')
console.log('只删 27.5.3', one.conflict)

const unique = new Set()
const counts = new Map()
for (const {name, edits} of branches()) {
  const r = replay(edits.map(({at, code}) => ({at, code: code ?? null})))
  assert.equal(r.passed, true, name)
  assert.equal(r.checks.length, 10)
  assert.ok(r.checks.every(Boolean))
  assert.deepStrictEqual(r.end, canon.end)
  assert.equal(r.end.trials[19], '贬退心猿')
  assert.equal(r.end.trials[44], '再贬心猿')
  const d = r.deltas
  // Zero-based event positions from atlas data for the six addresses in Branches.lade.
  const observed = [interval(d[157],d[162]), interval(d[321],d[368]), interval(d[707],d[740])]
  assert.equal(observed.join('/'), name)
  counts.set(observed[1], (counts.get(observed[1]) ?? 0) + 1)
  unique.add(JSON.stringify(d))
  console.log(name, r.steps, '步')
}
assert.equal(unique.size, 64)
assert.deepEqual([...counts.values()], [16,16,16,16])
console.log('终局相同的不同轨迹数', unique.size, '白虎岭区间的实际状态分布', counts)
