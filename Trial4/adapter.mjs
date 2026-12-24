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
 text:x=>{const t=rev.Proof.read(x);return t[0]==='nothing'?'X':t[1].slice(1).join('/')},
 now:()=>Number(hrtime.bigint())
}
