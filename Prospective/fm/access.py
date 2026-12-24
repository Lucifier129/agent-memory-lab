"""Check access, release integrity and upstream task packaging. Emits no restricted data."""
from frontier_memory import corpus
from frontier_memory.dream_task import build_dream_task
from pathlib import Path
import argparse, json, tempfile, shutil
p = argparse.ArgumentParser()
p.add_argument("folder",type=Path)
p.add_argument("--fetch",action="store_true")
args=p.parse_args()
root=args.folder
if args.fetch: corpus.fetch_corpus(root)
digest=corpus.corpus_digest(root)
if digest!=corpus.RELEASE_SHA256: raise ValueError("Wrong release")
files=len((root/corpus.SUMS_FILE).read_text().splitlines())
all_files=(root/corpus.INPUTS_DIR).exists()
smoke=Path(corpus.__file__).resolve().parents[2]/"smoke"/"corpus"
with tempfile.TemporaryDirectory() as temp:
    task=Path(temp)/"dream"
    d=build_dream_task(root if all_files else smoke,task,corpus.RELEASE_REVISION if all_files else "smoke")
    assert (task/"instruction.md").is_file() and d in (task/"task.toml").read_text()
    if all_files: assert d==digest
print(json.dumps(dict(repo=corpus.RELEASE_REPO,revision=corpus.RELEASE_REVISION,
  verified_manifest=digest,listed=files,full_corpus_verified=all_files,
  packaged_test_input=corpus.RELEASE_REVISION if all_files else "smoke",
  docker_cli=bool(shutil.which('docker')),modal_cli=bool(shutil.which('modal')),
  scored_trials=0,score=None),indent=2))
