// Strip transport metadata, preserve the commands, actual returned values and CLI usage.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const d=process.argv[2]
for(let i=1;i<=16;i++)for(const arm of [i<=8?'F':'E','C']){
 const j=arm+i, p=d+'/'+j
 if(!existsSync(p+'.end')) continue
 const file=f=>readFileSync(p+'.'+f,'utf8')
 assert.equal(file('prompt'),readFileSync('eval/task.txt','utf8')+readFileSync('eval/'+i+'.tsv','utf8'))
 const logs=file('log').trim().split('\n').map(v=>JSON.parse(v))
 const calls=logs.filter(x=>x.type==='item.completed'&&x.item.type==='command_execution').map(x=>x.item)
 const done=logs.filter(x=>x.type==='turn.completed')
 assert.equal(done.length,1)
 const response={batch:i,arm,start_ms:Number(file('start')),end_ms:Number(file('end')),usage:done[0].usage,calls,answer:file('last')}
 writeFileSync('raw/'+j+'.json',JSON.stringify(response,null,2)+'\n')
}
