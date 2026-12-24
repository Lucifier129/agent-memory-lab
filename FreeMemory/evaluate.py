"""Bind the unmodified official functions to plain single-answer predictions, without loading models or ROUGE."""
import ast,json,string,re,csv,statistics,hashlib,pathlib
from collections import defaultdict
from statistics import median
source=pathlib.Path('eval_other_utils.py').read_bytes()
assert hashlib.sha256(source).hexdigest()=='d77976be409298970614d477a9d8003850caddb0510e56a7e821a037d98493a2'
required={'normalize_answer','parse_output','drqa_exact_match_score','substring_exact_match_score','drqa_metric_max_over_ground_truths'}
defs=[f for f in ast.parse(source).body if isinstance(f,ast.FunctionDef) and f.name in required]
assert {f.name for f in defs}==required
exec(compile(ast.Module(defs,type_ignores=[]),'eval_other_utils.py','exec'))
def score(f,p,ans):
    return int(any(drqa_metric_max_over_ground_truths(f,y,ans) for y in (p,parse_output(p))))
def load(file):
    with open(file+'.json') as f:return json.load(f)
def write(name,rows):
    with open(name+'.tsv','w') as file:
        writer=csv.DictWriter(file,fieldnames=list(rows[0]),delimiter='\t',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
pred=load('predictions')
gold=load('references')
dev={0,4}
devpaths={p['path'] for p in pred if p['i'] in dev}
assert len({(x['i'],x['j']) for x in pred})==len(pred)==800
for p in pred:
    ans=gold[p['i']][p['j']]
    p.update(sub=score(substring_exact_match_score,p['output'],ans),exact=score(drqa_exact_match_score,p['output'],ans),stale=score(substring_exact_match_score,p['first'],ans),novel=int(p['path'] not in devpaths))
write('graded',pred)
stats=[]
for i in [0,4,1,5,2,6,3,7]:
    xs=[p for p in pred if p['i']==i]
    stats.append(dict(source=xs[0]['source'],**{k:sum(p[k] for p in xs) for k in ('sub','exact','stale','novel')},novelRight=sum(p['novel']*p['sub'] for p in xs),abstain=sum(not p['output'] for p in xs)))
write('scores',stats)
runs=defaultdict(list)
for r in load('times'):runs[r['i'],r['arm']].append(r)
out=[]
for (i,a),xs in runs.items():
    assert len(xs)==21
    assert len({tuple(x['counts']) for x in xs})==1
    row=dict(source=xs[0]['source'],arm=a)
    for field in ['build','total20','total50','total','read','early','late']:
        row[field]=round(median(x[field] for x in xs),5)
    row.update(zip(['facts','unparsed','lookups','hits','decoded','promotions'],xs[0]['counts']))
    out.append(row)
write('cost',out)
