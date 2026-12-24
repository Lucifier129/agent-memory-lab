"""Read only archived reports and prompts, no model calls."""
import gzip,json,pathlib,sys
for path in sorted(pathlib.Path(sys.argv[1]).glob("final_results/runs/*/tasks/blind_spectrum_monitoring.json.gz")):
    with gzip.open(path) as f: a=json.load(f)
    allruns=[dict(run_index=-1,trace=a.get("baseline_trace"))]+a["run_traces"]
    for r in allruns:
        t=r["trace"] or {}
        xs=t.get("interactions") or []
        print(json.dumps(dict(system=path.parents[1].name,idx=r["run_index"],phase=t.get("phase"),length=len(xs),
         prompts=[e["query"]["prompt"] for e in xs],
         answers=[None if (e["response"].get("metadata") or {}).get("latency_timeout") else e["response"]["action"] for e in xs],
         scores=[o["reward"] for o in t.get("instance_outcomes",[])],score=(t.get("result") or {}).get("score"))))
