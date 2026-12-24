import {read,put} from './data.mjs'
import {render} from './out/chart.mjs'
const tab=name=>read('results/'+name+'.tsv').trim().split('\n').slice(1).map(l=>l.split('\t'))
put('results/compare.svg',render(tab('totals'),tab('cumulative')))
