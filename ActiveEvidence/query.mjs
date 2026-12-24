import {choose} from './out/policies/v6.ts'
import {recall} from './out/policies/recall.ts'
import {resume} from './out/memory.mjs'
import {ask,commit} from './out/client.mjs'
import {add} from './out/state.mjs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
// Trusted prior records only. Use a unique book revision key per source.
export async function survey(book,card,history,getBlock){
 if(book==='A'||/[\n\t]/.test(book)||!book)throw Error('Choose a unique revision other than the training ID A.')
 if(!card.ids.length||card.ids.length>16||new Set(card.ids).size!==card.ids.length||card.ids.some(x=>!/^B\d{3}$/.test(x))||!card.name||/[\n\t]/.test(card.name))throw Error('Expected 1–16 distinct Bnnn IDs and a literal name.')
 if(card.counts.some(r=>![r.lo,r.hi,r.n].every(Number.isInteger)||r.lo<0||r.lo>=r.hi||r.hi>card.ids.length||r.n<0||r.n>r.hi-r.lo))throw Error('Invalid counts')
 const known=recall(book,card.name,card.ids,history)
 let state=resume(card,known)
 const initial=state.values.length,queries=[]
 while(!state.answer){
  const q=ask(card,state,choose(card.ids,state.values))
  const line=await getBlock(q.id,q)
  if(/[\n\t]/.test(line))throw Error('Expected one line without tabs')
  state=add(card,state,q.j,line)
  const e=state.log.at(-1)
  queries.push({...q,bit:e.b,remaining:e.post,refuted:e.b==='1'?q.ifYesReject:q.ifNoReject,line})
 }
 return {initial,known,answer:state.answer,queries,history:history.concat(commit(book,card,state))}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,b='B']=process.argv.slice(2)
 if(!['B','C'].includes(b)||!['walk','cold','trace'].includes(mode))throw Error('node query.mjs walk|cold|trace B|C')
 const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
 const cards=JSON.parse(read('sample.json'))[b]
 const lines=read('books/'+b+'.txt').split('\n')
 let history=[]
 for(const c of cards){
  const result=await survey(b,c.card,mode==='cold'?[]:history,id=>lines.find(l=>l.startsWith(id+' ')))
  console.log(c.i,c.card.name,result.initial,'candidates',result.queries.length,'reads',result.answer)
  if(mode==='trace')for(const q of result.queries)console.log(JSON.stringify(q))
  history=result.history
 }
}
