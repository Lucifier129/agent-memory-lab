import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {grade,summary} from './out/score.ts'
const a=process.argv[2]
const lines=p=>readFileSync(p,'utf8').trim().split(/\r?\n/)
const gold=[...lines(a+'/eval/gold.tsv'),...lines(a+'/eval/keyM.tsv')]
const alt=lines(a+'/eval/keyL.tsv')
const all=[['job','id','domain','answer','gold','references','correct','grounded','false_accept']]
const stats=[['group','QA_correct','QA_n','QA_grounded','short_correct','short_n','short_false_accept','long_correct','long_n','long_false_accept','long_type_hit','long_prefix_hit','long_valid_hit']]
for(const g of 'NRWFCTVP'){
  const rows=[]
  for(const i of ['1','2','1L','2L']){
    const job=g+i
    const file=a+'/results/raw/'+job+'.txt'
    if(!existsSync(file)&&process.argv.includes('--partial')) continue
    const r=grade(i.length>1?alt:gold,lines(file),readFileSync(a+'/packets/'+g+'.txt','utf8'),job)
    rows.push(...r)
    for(const t of r)all.push([job,t.key,t.cluster,t.answer,t.expected,t.refs,+t.hit,t.key.startsWith('Q')?+t.grounded:'',+t.passedBad])
  }
  stats.push([g,...summary(rows)])
}
for(const [filename,table] of [['items',all],['summary',stats]]){
  const tsv=table.map(row=>row.join('\t')).join('\n')+'\n'
  writeFileSync(a+'/results/'+filename+'.tsv',tsv)
  if(filename==='summary')process.stdout.write(tsv)
}
