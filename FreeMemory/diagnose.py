from evaluate import *
by={(x['i'],x['j']):x for x in load('reach')}
rows=[]
for i in [1,2,3,5,6,7]:
    xs=[p for p in pred if p['i']==i]
    fresh=[p for p in xs if not by[i,p['j']]['repeat']]
    misses=[p for p in xs if not p['sub']]
    reach=sum(any(score(drqa_exact_match_score,k,gold[i][p['j']]) for k in by[i,p['j']]['candidates']) for p in misses)
    rows.append(dict(source=xs[0]['source'],unseen=len(fresh),unseenRight=sum(p['sub'] for p in fresh),wrong=len(misses),reachableButWrong=reach if i<4 else 'NA',medianReachable=median(len(by[i,p['j']]['candidates']) for p in xs) if i<4 else 'NA'))
write('diagnostics',rows)
for name in ['cost.tsv',*sorted(pathlib.Path('.').glob('repeat.*/cost.tsv'))]:
    with open(name) as f:xs=[x for x in csv.DictReader(f,delimiter='\t') if not x['source'].endswith('_6k')]
    print(name)
    for a in ['code0','wiki0','raw0','wiki1']:
        print(a,[round(sum(float(x[k]) for x in xs if x['arm']==a),3) for k in ['build','total20','total50','total','read','early','late']])
import collections
prior={(x['i'],x['j']):x for x in pred if x['i'] in dev}
lookup={(x['i'],x['j']):x for x in pred}
dups=[]
for x in load('reach'):
    if not x['repeat']:continue
    i,j,old=x['i'],x['j'],x['fromIndex']
    k=0 if i<4 else 4
    prev=prior[k,old]
    dups.append(dict(i=i,j=j,priorIndex=old,changed=int(gold[i][j]!=gold[k][old]),old=score(substring_exact_match_score,prev['output'],gold[i][j]),fresh=lookup[i,j]['sub']))
write('repeatQuestions',dups)
print('Repeated question count, changed reference, reused answer correct, recalculated correct:',len(dups),*[sum(r[k] for r in dups) for k in ('changed','old','fresh')])
