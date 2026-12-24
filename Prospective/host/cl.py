"""I/O to unchanged upstream CL Bench task. Use CL checkout in PYTHONPATH."""
import sys, json, dataclasses, pathlib
from src.tasks.blind_spectrum_monitoring.task import BlindSpectrumMonitoringTask, ScanReport
from src.interface import Response
op,idx=sys.argv[1:3]
task=BlindSpectrumMonitoringTask(schedule="default",corpus_id="mixed_grid_lifecycle",repeat_instructions=False)
task.prepare_run(int(idx))
q=task.reset()
actions=json.load(sys.stdin) if op=='replay' else []
seen=[]
while q:
    j=len(seen)
    obj=actions[j] if actions else {'transmitters':[]}
    resp=Response(action=ScanReport.model_validate({"transmitters":[]} if obj is None else obj),metadata={"latency_timeout":obj is None})
    r=task.step(resp)
    seen.append(dict(prompt=q.prompt,feedback=r.observation.content,instance=q.instance_id))
    q=r.next_query
assert len(seen)==90
if op=='replay':
    assert len(actions)==90
    original=json.loads(pathlib.Path(sys.argv[3]).read_text())
    assert [x["prompt"] for x in original]==[x["prompt"] for x in seen]
    result=task.evaluate()
    print(json.dumps(dict(curve=result.metrics['score_curve'],mean=result.score,rewards=[x.reward for x in result.instance_outcomes],n=result.metrics['n_scans_completed'])))
else:
    print(json.dumps(seen))
