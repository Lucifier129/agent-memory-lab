import {read,put} from '../io.mjs'
import {sensitivity} from './search.mjs'
const tab=p=>{const [h,...v]=read('results/'+p+'.tsv').trim().split('\n').map(s=>s.split('\t'));return v.map(xs=>Object.fromEntries(xs.map((x,i)=>[h[i],isNaN(+x)?x:+x])))}
const points=tab('cache').filter(x=>/^[0-4][AB][1-5]$/.test(x.group)).map(x=>({i:+x.group[0],arm:x.group[1],k:+x.group[2],value:x.fullProgram}))
const path=tab('tree')
const out=sensitivity(points,tab('sessions'),path.map(x=>({index:x.i,arm:x.a,k:x.k,score:x.score,output:x.output,reference:x.ref})),path[0].lambda)
put('sensitivity/selection.tsv',out.join('\n')+'\n')
