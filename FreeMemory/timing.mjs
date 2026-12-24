import {data} from './dataset.mjs'
import {build,solve,reward,selectArm,selectFinal} from './out/engine.mjs'
import fs from 'node:fs'
import {strict as assert} from 'node:assert'
import {performance} from 'node:perf_hooks'
const arms=['raw0','raw1','raw2','wiki0','wiki1','wiki2'],code='code0'
const median=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)]
function trial(i,arm){
 const row=data[i],mh=row.metadata.source.includes('_mh_')
 assert.equal(row.questions.length,100)
 const out=[],t0=performance.now()
 const idx=build(row.context.split('\n'),arm.slice(0,-1),Number(arm.at(-1)))
 const times=[performance.now()]
 for(let j=0;j<100;j++){
  out.push(solve(idx,row.questions[j],mh))
  if(j===19||j===49||j===79||j===99)times.push(performance.now())
 }
 const [b,q20,q50,q80,q100]=times
 return {i,arm,source:row.metadata.source,build:b-t0,total20:q20-t0,total50:q50-t0,total:q100-t0,read:q100-b,early:q20-b,late:q100-q80,out,counts:idx.counts}
}
function bench(i,names,n){
 const times=[],rows={}
 for(let k=0;k<n+3;k++){
  let order=names.map((_,j)=>names[(j+k)%names.length])
  if(Math.floor(k/names.length)%2===1&&names.length>2)order.reverse()
  for(const name of order){
   const {out,...x}=trial(i,name)
   if(k===0)rows[name]=out
   if(k>=3)times.push({...x,k:k-3})
  }
 }
 for(const key of names)if(key!='first0')assert.deepEqual(rows[key],rows[code])
 return {rows,times}
}
const put=(p,x)=>fs.writeFileSync(p,JSON.stringify(x)+'\n')
if(process.argv[2]==='search'){
 const sums=arms.map(()=>0),visits=arms.map(()=>0),steps=[]
 for(let i=0;i<48;i++){
  const j=selectArm(sums,visits),a=arms[j]
  const results=[0,4].map(r=>{
   const x=bench(r,[a,code],5)
   const med=name=>median(x.times.filter(t=>t.arm===name).map(t=>t.total))
   return [med(code),med(a)]
  })
  const u=results.map(x=>reward(...x)).reduce((s,v)=>s+v,0)/2
  visits[j]++;sums[j]+=u;steps.push({j,u,results})
 }
 const winner=arms[selectFinal(sums,visits)]
 console.log({winner,visits,av:sums.map((v,i)=>v/visits[i])})
 put('selection.json',{winner,arms,visits,sums,steps})
}else{
 const {winner}=JSON.parse(fs.readFileSync('selection.json'))
 const names=[...new Set([code,winner,'wiki0','raw0','wiki1','raw1','first0'])]
 let records=[],pred=[]
 for(const i of [0,4,1,5,2,6,3,7]){
  const {times,rows}=bench(i,names,21);records.push(...times)
  const {answers,metadata}=data[i]
  for(let j=0;j<100;j++)pred.push({i,j,source:metadata.source,output:rows[code][j].value,path:rows[code][j].path,first:rows.first0[j].value})
  console.log(metadata.source,times[0].counts.slice(0,2))
 }
 put('times.json',records);put('predictions.json',pred)
 put('references.json',data.map(x=>x.answers))
}
