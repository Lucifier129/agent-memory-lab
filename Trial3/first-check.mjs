// Typecheck fresh source with no project cache. Includes CLI startup, standard library
// interfaces may already be cached. No sampling of the proof-erased JS path here.
import {readFileSync,writeFileSync,mkdtempSync,rmSync,copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const out=['round\tfresh_typecheck_ns']
for(let i=0;i<7;i++){
 const d=mkdtempSync(join(tmpdir(),'agda-xy-'))
 try{
   copyFileSync('src/Evidence.agda',join(d,'Evidence.agda'))
   const a=process.hrtime.bigint()
   execFileSync(process.argv[2],['--no-libraries','Evidence.agda'],{cwd:d})
   out.push((i+1)+'\t'+(process.hrtime.bigint()-a))
 }finally{rmSync(d,{recursive:true})}
}
writeFileSync('results/typecheck.tsv',out.join('\n')+'\n')
