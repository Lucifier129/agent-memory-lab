import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import {prepare,calculate,delta,quotes,probe} from './out/app/service.mjs'
const bundled=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8')
const digest=s=>createHash('sha256').update(s).digest('hex')
const version=digest(bundled('out/app/service.mjs'))
export function shelf(source){
 const raw=source.replace(/\r\n/g,'\n'),index=prepare(raw),textID=digest(raw)
 function issue(edition,jobs){
  const rows=calculate(index,edition,jobs)
  quotes(raw,rows)
  return {textID,version,edition,rows}
 }
 function verify(ticket,edition,jobs){
  return isDeepStrictEqual(ticket,issue(edition,jobs))
 }
 function diff(from,to,jobs){
  const a=issue(from,jobs),b=issue(to,jobs)
  return jobs.map((job,i)=>({job,from,to,...delta(a.rows[i],b.rows[i])}))
 }
 return {issue,verify,diff,probe:()=>probe(index),turns:()=>[...index]}
}
export function open(book='B'){
 const raw=['A','B','C'].includes(book)?bundled('books/'+book+'.txt'):fs.readFileSync(book,'utf8')
 return shelf(raw)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [action,b='B',v='3',...args]=process.argv.slice(2)
 const help="node recall.mjs query B 3 悟空 师父 5 [start end]\nnode recall.mjs batch B 3 jobs.tsv\nnode recall.mjs diff B 2 3 悟空 师父 5\nnode recall.mjs verify B 3 jobs.tsv receipt.json\nnode recall.mjs probe B\nnode recall.mjs list B\nReplace B with A, C or a local UTF-8 file of Bnnn blocks."
 if(!action||action==='--help'){console.log(help);process.exit()}
 const lib=open(b),edition=Number(v)
 const single=([x,y,k='5',lo='1',hi=lib.turns().length])=>[[lo,hi,x,y,k].join('\t')]
 const fromFile=p=>fs.readFileSync(p,'utf8').split(/\r?\n/).filter(Boolean)
 let result
 if(action==='query')result=lib.issue(edition,single(args))
 else if(action==='probe'){const jobs=lib.probe();result={jobs,receipts:jobs.length?[1,2,3].map(v=>lib.issue(v,jobs)):[]}}
 else if(action==='list'){console.log(lib.turns().join('\n'));process.exit()}
 else if(action==='batch')result=lib.issue(edition,fromFile(args[0]))
 else if(action==='diff')result=lib.diff(edition,Number(args[0]),single(args.slice(1)))
 else if(action==='verify'){result={valid:lib.verify(JSON.parse(fs.readFileSync(args[1],'utf8')),edition,fromFile(args[0]))};if(!result.valid)process.exitCode=1}
 else throw Error(help)
 console.log(JSON.stringify(result,null,2))
}
