"""JSON lines I/O to upstream.DatabaseExploration with per-action timeout."""
import os,json,sys
from pathlib import Path
from src.tasks.database_exploration.task import DatabaseExploration, DatabaseAction
from src.interface import Response
task=DatabaseExploration(schedule='default',run_index=0)
q=task.reset()
def send(obj):print(json.dumps(obj),flush=True)
try:
    send({'text':q.prompt,'id':q.instance_id})
    for line in sys.stdin:
        x=json.loads(line)
        if x.get('timeout'):
            action=task.get_timeout_fallback_response(q,60, x['ms']/1000)
        else:
            action=Response(action=DatabaseAction(action=x['op'],content=x['value']))
        res=task.step(action)
        q=res.next_query
        event={'feedback':res.observation.content,'complete':res.observation.instance_complete,'next':q.prompt if q else None,'id':q.instance_id if q else None}
        if res.instance_outcome:
            o=res.instance_outcome
            event.update(score=o.reward,ok=o.success,queries=o.metadata['num_queries'],regret=o.metadata['regret'])
        if res.done:
            r=task.evaluate()
            event.update(total=r.score)
        send(event)
        if res.done:break
finally:
    if task._conn is not None: task._conn.close()
    if task._temp_db_path:Path(task._temp_db_path).unlink(missing_ok=True)
