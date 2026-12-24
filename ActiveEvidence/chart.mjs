import {read,put} from './data.mjs'
import {chart} from './out/chart.mjs'
const table=k=>read('results/'+k+'.tsv').trim().split('\n').slice(1).map(l=>l.split('\t'))
put('results/evidence.svg',chart(table('totals'),table('reasons')))
