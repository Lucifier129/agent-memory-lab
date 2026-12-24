import {read,put} from './io.mjs'
import {section} from './out/plot.mjs'
const parse=p=>{const [cols,...lines]=read('results/test_'+p+'.tsv').trim().split('\n').map(l=>l.split('\t'));return lines.map(xs=>Object.fromEntries(cols.map((k,j)=>[k,isNaN(+xs[j])?xs[j]:+xs[j]])))}
const xs=parse('scores'),obs=parse('scans')
const panels=[-1,5,6,7,8,9].flatMap(i=>[0,1,2].map(m=>section(xs,obs,i,m)))
put('results/index.html',read('host/plot.html').replace('PANELS',panels.join('\n')))
