import {read,put} from './io.mjs'
import {legend,panel} from './out/view.mjs'
const tab=p=>{const [h,...v]=read('results/'+p+'.tsv').trim().split('\n').map(s=>s.split('\t'));return v.map(xs=>Object.fromEntries(xs.map((x,i)=>[h[i],isNaN(+x)?x:+x])))}
const x=tab('steps').filter(x=>x.phase==='primary'),cs=tab('sessions')
const opts=[-1,0,1,2,3,4]
const divs=opts.flatMap(i=>[0,1].map(d=>'<section id="p'+i+'d'+d+'" hidden>'+panel(x,cs,i,!!d)+'</section>'))
put('results/index.html',read('host/view.html').replace('OPTIONS',opts.map(i=>'<option value="'+i+'">'+legend(i)+'</option>').join('')).replace('PANELS',divs.join('\n')))
