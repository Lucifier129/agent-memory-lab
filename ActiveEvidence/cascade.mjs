import {load,route} from './collect.mjs'
import {task,save} from './data.mjs'
import {chain} from './out/cascade.mjs'
const a=task(13,route()),b=task(15,a.leaf)
const x=load('w13').known.slice()
for(const e of load('w13').evidence)x[e.j]=e.b
save('cascade',chain(a,b,x,load('w15').known))
