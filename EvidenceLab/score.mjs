import {sparse,focal} from './out/sparse.ts'
import {faulty} from './out/fault.ts'
import {trial,article,show,oracle,byPath} from './out/engine.ts'
import {result,score,select,gate} from './out/search.ts'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const dir=process.argv[2],read=f=>fs.readFileSync(f,'utf8')
const plan=JSON.parse(read('protocol.json')), history=[]
const transfer=JSON.parse(read('transfer.json'))
let extensionArm='W'
if(!dir || process.argv.includes('--all'))plan.ids.transfer=transfer.ids
const info=['stage\tround\tbook\tfamily\tdepth\tarm\tactor\tref\texact\tfalseClaim\tabstain\tstale\tinputs\tcached\toutputs\tthinking\tms']
const items=['stage\tround\tarm\tid\tanswer\tref\tgold\tevidence\texact\toldBinding']
const probes=[items[0]], timing=['stage\tround\tarm\tstarted\tended\tretries\tresponseBytes']
const routing=['round\tbranch\treward\tnext'],decision=['stage\tbetter_accuracy\tcheaper25\taccuracy_delta\tfalseClaim_delta\tpromote']
for(const [stage,ids] of Object.entries(plan.ids)){
  const stageHistory=[], test=stage==='transfer'
  for (const i of ids){
    const path='runs/r'+i+'.json',base=dir+'/r'+i
    if(dir && fs.existsSync(base+'/inputs.json')){
      const inputs=JSON.parse(read(base+'/inputs.json'))
      const arms=test?[...transfer.arms,'M']:['C',inputs.other]
      if(!arms.every(arm=>fs.existsSync(base+'/'+arm+'.end')))break
      const jobs={}
      for(const arm of arms){
        const name=base+'/'+arm
        const log=read(name+'.log').trim().split('\n').map(s=>JSON.parse(s))
        const calls=log.filter(r=>r.type==='item.completed'&&r.item.type==='command_execution').map(r=>r.item)
        assert.equal(read(name+'.prompt'),read('task.txt'))
        assert.equal(log.at(-1).type,'turn.completed')
        assert.equal(log.filter(e=>e.type==='item.completed'&&e.item.type==='agent_message').at(-1).item.text.trim(),read(name+'.last').trim())
        jobs[arm]={started:Number(read(name+'.start')),ended:Number(read(name+'.end')),retries:read(name+'.err').split('retrying response stream').length-1,calls,answer:read(name+'.last'),ms:+read(name+'.end')-Number(read(name+'.start')),usage:log.at(-1).usage}
      }
      fs.writeFileSync(path,JSON.stringify({inputs,jobs},null,2)+'\n')
    }
    if(dir && !fs.existsSync(path))break
    const {inputs,jobs}=JSON.parse(read(path))
    const {book,family,depth,seed,qs,other}=inputs
    assert.equal(inputs.i,i)
    assert.equal(other,stage==='extension'?extensionArm:'W')
    assert.equal(seed,11383+i*173)
    assert.equal(book,i<30?'A':i%2?'B':'C')
    assert.equal(family+' '+depth,test?transfer.family+" "+transfer.depth:select(history))
    assert.deepEqual(trial(seed,family,depth),qs)
    const wiki=read('books/'+book+'/wiki.md').trimEnd(), facts=article(wiki)
    for(const q of qs)assert.equal(oracle(q,false),byPath(q))
    const values=[]
    for(const arm of test?['C','W','S','M']:['C',other]){
      const j=jobs[arm],u=j.usage
      assert.equal(j.calls.length,1,path+arm)
      const call=j.calls[0]
      assert.match(call.command,/^\/bin\/zsh -l?c 'node read\.mjs'$/)
      assert.equal(call.exit_code,0)
      assert.equal(j.ms,j.ended-j.started)
      assert.ok(j.ms>0 && Number.isInteger(j.retries))
      timing.push([stage,i,arm,j.started,j.ended,j.retries,Buffer.byteLength(call.aggregated_output)].join('\t'))
      assert.equal(call.aggregated_output.trimEnd(),arm==='M'?sparse(i,wiki,qs):arm==='S'?faulty(wiki,qs):show(arm,wiki,qs))
      const s=score(qs,facts,j.answer,u.input_tokens,u.cached_input_tokens,u.output_tokens,u.reasoning_output_tokens,j.ms)
      info.push([stage,i,book,family,depth,arm,...info[0].split('\t').slice(6).map(f=>s[f])].join('\t'))
      for (const r of s.details)items.push([stage,i,arm,r].join('\t'))
      if(test){
        const k=focal(i,qs)
        probes.push([stage,i,arm,s.details[k]].join('\t'))
        if(arm==='M'){
          const m=call.aggregated_output.trimEnd().split('\n')
          const at=m.length-qs.length+k
          const c=jobs.C.calls[0].aggregated_output.trimEnd().split('\n')
          const stale=jobs.S.calls[0].aggregated_output.trimEnd().split('\n')
          assert.notEqual(c[at],stale[at])
          c[at]=stale[at]
          assert.deepEqual(c,m)
        }
      }
      values.push(s)
    }
    const r=result(i,book,family,depth,...values)
    if(!test)history.push(r);stageHistory.push(r)
    if(stage==='explore')routing.push([i,r.branch,r.reward,select(history)].join('\t'))
  }
  if(!dir||process.argv.includes('--all'))assert.equal(stageHistory.length,ids.length)
  if(stage==='confirm' && gate(stageHistory).endsWith('true'))extensionArm='T'
  if(!test && stageHistory.length)decision.push([stage,gate(stageHistory)].join('\t'))
}
for(const [f,data] of Object.entries({sessions:info,items,routing,decision,probes,timing}))fs.writeFileSync('results/'+f+'.tsv',data.join('\n')+'\n')
console.log(history.length,select(history))
