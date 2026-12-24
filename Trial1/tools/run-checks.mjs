// Host adapter: execute generated Lade, invoke Lean, collect elaboration / #eval / kernel results.
import {readFileSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {materialize} from './out/bridge.ts'
const read = p => readFileSync(p,'utf8').trimEnd()
const group = read('layer')
if (!['C','T','V','P'].includes(group)) throw Error('unknown group')
const directory = process.env.SAVE_LEAN
const base = group === 'C' ? '' : read('Form.lean')+'\n'
function runLean(s) {
  const out=spawnSync('./lean',['--stdin'], {input:s,encoding:'utf8',timeout:30000})
  if (out.error || out.signal) throw out.error ?? Error(out.signal)
  return {ok:out.status===0, log:out.stdout+out.stderr}
}
console.log('樹/土/已摘 起點→終點。Lade前綴庫存只按字面兩端轉移，未核對動詞。若有類型錯，優先類型錯。任何數值檢查都沒有驗證原文斷言。')
for(const line of read('writes.tsv').split('\n')){
  const m=materialize(line)
  let msg=m.summary
  if(group!=='C'){
    const evaluate=group!=='T'
    let program=base+m.term+(evaluate?'#eval '+m.expr+'\n':'')
    const result=runLean(program)
    if(!result.ok){
      if(!/type mismatch/i.test(result.log) || !result.log.includes('rfl')) throw Error(result.log)
      msg+=' 類型=不通過'
    } else {
      msg+=' 類型=通過'
      if(evaluate){
        const value=result.log.trim().split('\n').at(-1)
        if(!['true','false'].includes(value)) throw Error(result.log)
        msg+=' 規則求值='+value
        if(group==='P'){
          program+='theorem checked_'+m.id+' : '+m.expr+' = '+value+' := by decide +kernel\n#print axioms checked_'+m.id+'\n'
          const proof=runLean(program)
          if(!proof.ok || !proof.log.includes("'checked_"+m.id+"' does not depend on any axioms")) throw Error(proof.log)
          msg+=' 該布爾值已通過Lean內核證明'
        }
      }
    }
    if(directory) {
      writeFileSync(directory+'/'+m.id+'.lean',program)
      writeFileSync(directory+'/'+m.id+'.txt',runLean(program).log)
    }
  }
  console.log(msg)
}
