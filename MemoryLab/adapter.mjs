import ag from './out/jAgda.Evidence.mjs'
import rev from './out/jAgda.Revision.mjs'
import { hrtime } from 'node:process'
const step=rev.takeStep(null)(null)(null), join=rev.combine(null)(null)(null)
const actions={'落BE':ag.Act.drop,'復EB':ag.Act.rise,'摘BS':ag.Act.pick}
export const kernel={
 base:rev.base(null),
 action:label=>actions[label.slice(0,3)](BigInt(label.slice(3))),
 step:(x,a)=>step(x)(a)(null),
 join:(x,y)=>join(x)(y),
 enabled:(x,a)=>{const q=rev.Proof.read(x);return q[0]==="just"&&ag.ok(q[1])(a)},
 text:x=>{const t=rev.Proof.read(x);return t[0]==='nothing'?'X':t[1].slice(1).join('/')},
 now:()=>Number(hrtime.bigint())
}
// Make validated topology immutable at the JS boundary.
export function lockIndex(c) {
 for(const list of c.children) Object.freeze(list)
 Object.freeze(c.children)
 Object.defineProperty(c,'children',{writable:false,configurable:false})
 Object.defineProperty(c,'trusted',{writable:false,configurable:false})
}
