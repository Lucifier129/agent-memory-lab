import {read,put} from './io.mjs'
put('curve.html',read('app/curve.html').replace('DATA_HERE',()=>read('results/curve.tsv')).replace('JS_HERE',()=>read('out/curve.js')))
