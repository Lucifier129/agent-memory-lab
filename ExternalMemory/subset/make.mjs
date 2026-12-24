import fs from 'node:fs'
import {read,put} from '../io.mjs'
const root='subset'
put('core/short.lade',read('core/tree.lade').replace('[1,2,3,4,5]','[1,2,3]').replace('[2,3,4,5]','[2,3]'))
const a=read('audit.mjs').replace('./out/tree.mjs','./out/short.mjs').replaceAll('results/',root+'/').replace('k<6;k++','k<3;k++').replaceAll("exercise(i,a,6,'primary')","exercise(i,a,3,'primary')").replace('t<21','t<12').replace("fee(i,'A',6)","fee(i,'A',3)").replace('k<6)','k<4)').replace('[1,2,3,4,5,6]','[1,2,3]').replace('tsv(\'gate\',[gate]);','').replace('console.log(gate,selected)','console.log("Conditional replay",selected)')
put('limited.mjs',a)
const b=read('effect.mjs').replaceAll('results/',root+'/').replace('k<6;k++','k<3;k++').replace('k*15+30','k===2?90:k*15+30').replace('length:30','length:k===2?60:30').replace('if(k<5)past.push(...predictions.slice(15))','if(k<2)past.push(...predictions.slice(15));else past.push(...predictions.slice(15))').replace('current.push(...predictions.slice(0,15))','current.push(...predictions.slice(0,k===2?60:15))').replace('if(k)cases.push','if(k===2)timed.push(...predictions.slice(15));if(k)cases.push').replace('k<6;k++','k<3;k++').replace('5*j+k-1','2*j+k-1')
put('short-effect.mjs',b)
