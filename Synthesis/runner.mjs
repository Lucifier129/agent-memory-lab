import {task,read,put,leaves} from './data.mjs'
import {score,prompt} from './out/score.mjs'
import {select,update,tree} from './out/uct.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const arms='MTSDH'
export const load=id=>JSON.parse(read('runs/'+id+'.json'))
export const mem=a=>a==='H'?read('history.txt').trim().split('\n').filter(Boolean):[]
export const message=(t,a)=>prompt(t,a,read('prompt.txt'),read(a==='M'?'text.txt':'typed.txt'),read('find.txt'),mem(a))
export function prepare(d,i,leaf,a){
 const t=task(i,leaf),w=d+'/work/'
 fs.mkdirSync(w,{recursive:true})
 put(d+'/prompt',message(t,a))
 put(d+'/leaf',leaf)
 for(const [p,q] of [['guide.md','guide.md'],['kb','kb'],['out/engine.mjs','engine.mjs'],['books/'+t.book+'/source.txt','source.txt']])fs.copyFileSync(p,w+q)
 if(a==='D'||a==='H')fs.copyFileSync('plans.txt',w+'plans.txt')
 put(w+'history.txt',mem(a).join('\n'));put(w+'data.txt',t.publicText)
 put(w+'mode',a==='S'?'simple':a==='D'||a==='H'?'indexed':'manual')
}
export function collect(d,id){
 const events=read(d+'/log').trim().split('\n').map(JSON.parse)
 const last=events.at(-1)
 assert.equal(last.type,'turn.completed',id)
 const items=events.filter(e=>e.type==='item.completed').map(x=>x.item)
 const answer=read(d+'/last').trim()
 assert.equal(answer,items.filter(x=>x.type==='agent_message').at(-1).text.trim())
 const record={id,leaf:read(d+'/leaf'),prompt:read(d+'/prompt'),answer,start:+read(d+'/start'),end:+read(d+'/end'),usage:last.usage,events:items.filter(e=>e.type==='command_execution'||e.type==='file_change')}
 if(id!=='learn'){
  const t=task(+id.slice(0,-1),record.leaf)
  assert.equal(read(d+'/work/source.txt'),read('books/'+t.book+'/source.txt'))
  assert.equal(read(d+'/work/data.txt'),t.publicText)
 }
 put('runs/'+id+'.json',JSON.stringify(record,null,2)+'\n')
}
export function route(){
 const trials=[],nodes=['after\tnode\tn\tmean\tucb\tchoice'],steps=['i\tleaf\tMhits\tThits\tDhits\tMout\tTout\tDout\treward\tnext']
 for(let i=1;i<=6;i++){
  const leaf=select(trials,leaves)
  const names=['M','T','D']
  if(!names.every(a=>fs.existsSync('runs/'+i+a+'.json')))break
  const t=task(i,leaf),jobs=names.map(a=>load(i+a))
  const hits=jobs.map(j=>{assert.equal(j.leaf,leaf);assert.equal(j.prompt,message(t,j.id.at(-1)));return score(t,read('books/B/source.txt'),j.answer,[])})
  const out=jobs.map(j=>j.usage.output_tokens)
  const roll=update(leaf,hits,out);trials.push(roll)
  if(i>=4)nodes.push(...tree(trials,leaves))
  steps.push([i,leaf,...hits,...out,roll.reward,select(trials,leaves)].join('\t'))
 }
 put('results/rollouts.tsv',steps.join('\n')+'\n');put('results/tree.tsv',nodes.join('\n')+'\n')
 return select(trials,leaves)
}
if(process.argv[1].endsWith('/runner.mjs')){
 const [op,d,id,l]=process.argv.slice(2)
 if(op==='prep')prepare(d,+id.slice(0,-1),l,id.at(-1))
 if(op==='collect')collect(d,id)
 if(op==='route')console.log(route())
 if(op==='leaf')console.log(leaves[+d-1])
}
