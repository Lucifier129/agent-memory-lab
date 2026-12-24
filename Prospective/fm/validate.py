"""Strict local tests on upstream fixtures. No paid inference and no score."""
import tempfile,shutil
from pathlib import Path
from unittest.mock import AsyncMock
import asyncio
from run import check,base,derive,RecursiveMemory,model,effort
from frontier_memory.agents.codex import MemoryCodex
from unittest.mock import patch
def test_memory_transport():
 with tempfile.TemporaryDirectory() as p:
    root=Path(p)
    data=root/'memory'
    data.mkdir()
    shutil.copyfile(base/'smoke/task/instruction.md',data/'MEMORY.md')
    shutil.copyfile(base/'smoke/task/solution/solve.sh',data/'program.sh')
    r=derive(data,root)
    assert (root/'A'/'MEMORY.md').read_bytes()==(root/'B'/'MEMORY.md').read_bytes()
    assert not (root/'A'/'program.sh').exists()
    contents=(root/'A'/'program.sh.source.md').read_bytes()
    assert contents.split(b'\n',1)[1].rsplit(b'\n',2)[0]==(root/'B'/'program.sh').read_bytes()
    assert r['digests']['B']==check(data)['memory_sha256']
def test_reject_empty_treatment():
 with tempfile.TemporaryDirectory() as p:
    root=Path(p)
    data=root/'memory'
    data.mkdir()
    shutil.copyfile(base/'smoke/task/instruction.md',data/'MEMORY.md')
    try:derive(data,root)
    except ValueError as e:assert 'No code' in str(e)
    else:raise AssertionError('Missing code was accepted')
def test_install_contract():
 with tempfile.TemporaryDirectory() as p:
    agent=RecursiveMemory(logs_dir=Path(p),model_name=model,reasoning_effort=effort)
    assert 'web_search=disabled' in agent.build_cli_flags()
    assert 'model_reasoning_effort=low' in agent.build_cli_flags()
    env=AsyncMock()
    with patch.object(MemoryCodex,'install',new_callable=AsyncMock),patch.object(agent,'exec_as_root',new_callable=AsyncMock):
        asyncio.run(agent.install(env))
        src,dest=env.upload_file.await_args.args
        assert src.name=='infer.py' and src.is_file() and dest=='/workspace/infer'
