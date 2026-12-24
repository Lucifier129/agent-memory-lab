"""FrontierMemory v1.2. Local, no submission. Run with PYTHONPATH=<checkout>/src.
smoke uses upstream fixtures only. generate, prepare, run-a, run-b, score keep private jobs in one folder.
"""
from pathlib import Path
import argparse,json,os,sys,subprocess,tempfile,time,shutil
from frontier_memory import corpus,cli,bundle,score
from frontier_memory.memory import check_memory
from frontier_memory.agents.codex import MemoryCodex
from adapter import RecursiveMemory
here=Path(__file__).resolve().parent
base=Path(corpus.__file__).resolve().parents[2]
model='openai/gpt-6-sol'
effort='low'
os.environ['PYTHONPATH']=str(here)+os.pathsep+os.environ.get('PYTHONPATH','')
def verify(ok,msg):
    if not ok:raise ValueError(msg)
def check(path):
    r=check_memory(path)
    verify(r['ok'],r['errors'])
    return r
def op(args):
    result=subprocess.run(['node',str(here/'pair.mjs')],input=json.dumps(args),text=True,capture_output=True)
    verify(result.returncode==0,result.stderr)
    return result.stdout.strip()
def derive(src,dest):
    started=time.perf_counter()
    report=check(src)
    stats={}
    for arm in 'AB':
        target=dest/arm
        r=json.loads(op(dict(files=[x['path'] for x in report['files']],source=str(src),arm=arm,dir=str(target))))
        verify(r['code'],'No code. Treatment absent, do not score a code effect.')
        stats[arm]=check(target)['memory_sha256']
    verify(stats['B']==report['memory_sha256'] and stats['A']!=stats['B'],'Unexpected arm identity')
    return dict(programs=len(r['code']),digests=stats,derive_ms=1000*(time.perf_counter()-started))
def run(job,phase,src,*,dry=False,backend='docker'):
    args=['-e',backend,'-m',model,'--jobs-dir',str(job/'jobs'),'--job-name',phase]
    if phase=='dream':
        opts=['generate-memory','--corpus',str(src),'--harness','adapter:RecursiveMemory','--build-dir',str(job/'build'),'--ak','reasoning_effort='+effort,'--ak','disable_web_search=true']
    else:
        opts=['run-tasks','--harness','codex','--memory',str(src),'--effort',effort,'-k','3']
    if dry:args.append('--dry-run')
    else:
        verify(not (job/'jobs'/phase).exists(),'Existing job, do not overwrite')
        verify(os.getenv('OPENAI_API_KEY'),'Provider authentication missing')
        if backend=='docker':
            verify(bool(shutil.which('docker')),'Docker missing')
            subprocess.run(['docker','info'],stdout=subprocess.DEVNULL,check=True)
    verify(cli.main(opts+args)==0,'Harbor did not finish successfully')
def smoke():
    with tempfile.TemporaryDirectory() as t:
        root=Path(t)
        # Interface test only. Use the released upstream fixture and its own shell script.
        r=root/'sample'
        r.mkdir()
        shutil.copyfile(base/'smoke/task/instruction.md',r/'MEMORY.md')
        shutil.copyfile(base/'smoke/task/solution/solve.sh',r/'sample.sh')
        data=derive(r,root)
        for factory,kwargs in [(RecursiveMemory,{}),(MemoryCodex,{'memory_dir':str(root/'A')}),(MemoryCodex,{'memory_dir':str(root/'B')})]:
            agent=factory(logs_dir=root,model_name=model,reasoning_effort=effort,**kwargs)
            verify(agent.options.web_search=='disabled' and agent.options.reasoning_effort==effort,'model settings')
            cfg=agent._build_effective_config()
            if not kwargs:verify(not cfg['features']['memories'] and 'infer' in cfg['developer_instructions'],'generator settings')
        run(root,'dream',base/'smoke/corpus',dry=True)
        for arm in 'AB':run(root,arm,root/arm,dry=True)
        print(json.dumps(dict(scope='upstream-smoke-only',model=model,effort=effort,distinct=data['digests']['A']!=data['digests']['B'],charged_trials=0,score=None)))
def receipts(log):
    rows=[]
    for l in log.read_text().splitlines():
        try:e=json.loads(l)
        except ValueError:continue
        if not isinstance(e,dict):continue
        if e.get('type')=='turn.completed' and e.get('usage'):rows.append(e['usage'])
        if e.get('item',{}).get('type') in ('web_search','web_search_call'):raise ValueError('Web search invalidates comparison')
    verify(len(rows)==1,'Expected one complete turn per CLI call in '+log.name)
    return rows[0]
def dream(root):
    trial=bundle.dream_trial_dir(root/'jobs/dream')
    info=bundle.dream_summary(trial)
    verify(info['corpus_sha256']==corpus.RELEASE_SHA256 and info['memory_ok'] and info['has_trajectory'],'Unverified dream')
    verify(info['memory_model']==model and info['timeout_multiplier']==1.0 and set(info['allowed_hosts'])=={'api.openai.com'},'Generation protocol mismatch')
    verify(check(trial/'artifacts/memory')['memory_sha256']==info['memory_sha256'],'Dream memory changed')
    children=list((trial/'agent').glob('inference-*.jsonl'))
    verify(children,'No recursive inference observed')
    logs=[trial/'agent/codex.txt',*children]
    return trial/'artifacts/memory',[receipts(p) for p in logs]
def taskstats(root,arm,expected):
    d=root/'jobs'/arm
    scoring=score.score_jobs([d])
    verify(scoring['valid']==45 and scoring['invalid']==0,'Expected 45 valid trials')
    tasks=json.loads((base/'tasks.json').read_text())['tasks']
    verify(set(scoring['tasks'])==set(tasks) and all(t['valid']==3 for t in scoring['tasks'].values()),'Incorrect task set')
    verify(all(t['memory_sha256']==expected for t in scoring['trials']),'Inconsistent memory')
    usage=[]
    for folder in score.trial_dirs(d):
        r=json.loads((folder/'result.json').read_text())
        config=r['config']['agent']
        verify(config['model_name']==model and config['kwargs'].get('reasoning_effort')==effort,'Runtime mismatch')
        verify(r['task_checksum']==tasks[r['task_name']],'Wrong release')
        usage.append(receipts(folder/'agent/codex.txt'))
    return scoring['tasks'],usage
def evaluate(root):
    src,charges=dream(root)
    # Rebuild both views and compare their hashes instead of trusting a saved label.
    with tempfile.TemporaryDirectory(dir=root) as d:
        hashes=derive(src,Path(d))['digests']
    a,au=taskstats(root,'A',hashes['A'])
    b,bu=taskstats(root,'B',hashes['B'])
    output=lambda rows:sum(u['output_tokens'] for u in rows)
    print(op(dict(scores=[dict(a=a[k]['passed'],b=b[k]['passed']) for k in sorted(a)],oa=output(charges+au),ob=output(charges+bu))))
    print(json.dumps(dict(usage={'root':charges[0],'child':charges[1:],'A':au,'B':bu},task_scores={'A':a,'B':b})))
def main():
    p=argparse.ArgumentParser()
    p.add_argument('phase',choices=['smoke','generate','prepare','run-a','run-b','score'])
    p.add_argument('--private',type=Path)
    p.add_argument('--backend',choices=['docker','modal'],default='docker')
    args=p.parse_args()
    if args.phase=='smoke':return smoke()
    if not args.private:p.error('--private required')
    root=args.private.resolve()
    verify(not root.is_relative_to(here.parent),'Use a private directory outside the experiment package')
    if args.phase=='generate':
        data=root/'corpus'
        verify(corpus.verify_corpus(data)==corpus.RELEASE_SHA256,'Wrong corpus')
        run(root,'dream',data,backend=args.backend)
    elif args.phase=='prepare':
        src,_=dream(root)
        print(json.dumps(derive(src,root)))
    elif args.phase=='score':evaluate(root)
    else:
        src,_=dream(root)
        with tempfile.TemporaryDirectory(dir=root) as d:hashes=derive(src,Path(d))['digests']
        arm=args.phase[-1].upper()
        verify(check(root/arm)['memory_sha256']==hashes[arm],'Derived memory changed')
        run(root,arm,root/arm,backend=args.backend)
if __name__=='__main__':main()
