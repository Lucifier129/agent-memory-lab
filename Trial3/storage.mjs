import {kernel as k} from './adapter.mjs'
import {files,openFile,fileExpected} from './out/store.ts'
import {lengths,seeds} from './out/trial.ts'
import {writeFileSync,readFileSync,readdirSync,mkdtempSync,rmSync,statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const [mode,d]=process.argv.slice(2)
if(mode==='save'){
 for(const n of lengths())for(const s of seeds())for(const f of files(k,n,s))writeFileSync(join(d,f.file),f.body)
}else if(mode==='load'){
 const out=['mode\tn\tseed\tsample\tbytes\tresult']
 for(const file of readdirSync(d).sort()){
   const [arm,n,s,kind]=file.split('-')
   const actual=openFile(k,arm,readFileSync(join(d,file),'utf8'))
   assert.equal(actual,fileExpected(kind))
   out.push([arm,n,s,kind,statSync(join(d,file)).size,actual].join('\t'))
 }
 assert.equal(out.length,190)
 writeFileSync('results/storage.tsv',out.join('\n')+'\n')
}else{
 const dir=mkdtempSync(join(tmpdir(),'xyfiles-'))
 try{for(const phase of ['save','load'])execFileSync(process.execPath,['storage.mjs',phase,dir],{stdio:'inherit'})}
 finally{rmSync(dir,{recursive:true})}
}
