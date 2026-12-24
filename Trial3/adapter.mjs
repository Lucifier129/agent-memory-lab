// FFI from Lade to safe Agda's JS backend. No proof constructors exported to callers.
import ag from './out/jAgda.Evidence.mjs'
import {hrtime} from 'node:process'
const fromMaybe=m=>m[0]==='just'?m[1]:null
const stock=x=>x[0]==='record'?ag.Cont.view(x):x
const push=ag.push(null)
export const kernel={
  initial:ag.initial,root:ag.root,
  encode:(name,n)=>ag.Act[name](BigInt(n)),
  plain:(x,a)=>fromMaybe(ag.plain(x)(a)),
  push:(x,a)=>fromMaybe(push(x)(a)),
  blocked:x=>x===null, show:x=>x===null?'X':stock(x).slice(1).join('/'),
  value:x=>Number(stock(x)[1])+1, time:()=>Number(hrtime.bigint())
}
