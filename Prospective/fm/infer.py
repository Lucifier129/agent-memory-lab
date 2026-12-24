#!/usr/bin/env python3
"""Run only inside the official Harbor memory job, using its installed Codex runtime."""
import json,subprocess,sys,tempfile
from pathlib import Path
if __name__=="__main__":
    root=Path("/logs/agent")
    if not (root.is_dir() and Path("/evidence/inputs").is_dir()):sys.exit("Harbor job required")
    data=sys.stdin.buffer.read(32001)
    if not data or len(data)>32000:sys.exit("Expected 1..32000 bytes")
    with tempfile.NamedTemporaryFile(dir=root,prefix="inference-",suffix=".jsonl",delete=False) as log:
        fn=Path(log.name)
        with tempfile.TemporaryDirectory() as home:
            out=Path(home)/"answer"
            prompt="Use only the supplied evidence. No tools. No further calls. Return a concise evidence-grounded answer."
            cmd=["codex","exec","--ephemeral","--skip-git-repo-check","--json","--model","gpt-6-sol",
                 "--sandbox","read-only","-c",'web_search="disabled"',"-c",'model_reasoning_effort="low"',
                 "-c","features.memories=false","-c","developer_instructions="+json.dumps(prompt),"-o",str(out),"-"]
            result=subprocess.run(cmd,cwd=home,input=data,stdout=log,timeout=600)
            log.flush()
            result.check_returncode()
            events=[json.loads(s) for s in fn.read_text().splitlines() if s.strip()]
            if any(e.get('type')=='item.completed' and e['item']['type'] not in ['agent_message','reasoning'] for e in events):
                sys.exit("Child tool call invalid")
            if not events or not events[-1].get('usage'):sys.exit("Missing receipt")
            print(out.read_text())
