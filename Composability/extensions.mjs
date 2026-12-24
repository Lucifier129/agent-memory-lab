import {test,read} from './data.mjs'
import {rankTest} from './out/rankcase.ts'
export function item(i,leaf){
 if(i<30)return test(i,leaf)
 const p='books/'+(i===30||i%2?'B':'C')+'/'
 return rankTest(i,read('question.txt'),read(p+'source.txt'),read(p+'terms.txt'))
}
export function learn(a,v){
 return read('basic.txt')+'\n'+read('lesson.txt')+(a==='T'?'':read('compute.txt'))+read(a+'.txt')+item(v==='rank'?30:0,v).body
}
