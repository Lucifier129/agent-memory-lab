"""Replay through the upstream task API. No score or feedback enters model sessions."""
from src.tasks.blind_spectrum_monitoring.task import BlindSpectrumMonitoringTask, ScanReport
from src.interface import Response
import json,sys,hashlib
for line in sys.stdin:
    ix,answers=json.loads(line)
    task=BlindSpectrumMonitoringTask(schedule='default',corpus_id='mixed_grid_lifecycle',repeat_instructions=False)
    task.prepare_run(ix)
    q=task.reset()
    prompts=[]
    for answer in answers:
        prompts.append(q.prompt)
        r=task.step(Response(action=ScanReport.model_validate(answer or {'transmitters':[]}),metadata={'latency_timeout':answer is None}))
        q=r.next_query
    assert q is None and len(answers)==90
    ev=task.evaluate()
    print(json.dumps({'rewards':[o.reward for o in ev.instance_outcomes],'score':ev.score,'prompts':hashlib.sha256(''.join(prompts).encode()).hexdigest()}),flush=True)
