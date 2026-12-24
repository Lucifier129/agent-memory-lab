#!/bin/bash
# Rebuild the controller from old B traces, then run the untouched test traces.
# No inference or network access. Set CL, COMPILER, PY to absolute paths.
set -euo pipefail
cd "$(dirname "$0")"
here=$PWD
default=${J:-/tmp/cm-$(id -u)-1224}
export CL=${CL:-"$default/slice"}
export COMPILER=${COMPILER:-"$default/ladec"}
export PY=${PY:-"$default/env/bin/python"}
export ROOT=${ROOT:-$PWD/../../lade}
export PYTHONDONTWRITEBYTECODE=1
test -x "$COMPILER" && test -x "$PY" || { echo "Missing compiler or Python"; exit 2; }
for f in frozen design controller selection secondary manifest;do shasum -a 256 -c "$f.sha256" >/dev/null;done
(cd "$CL";shasum -a 256 -c "$here/cl.sha256" >/dev/null)
"$PY" - <<'PY'
import tempfile,shutil,subprocess,pathlib,os
with tempfile.TemporaryDirectory() as tmp:
    source=pathlib.Path.cwd()
    copy=pathlib.Path(tmp)/"test"
    shutil.copytree(source,copy)
    os.chdir(copy)
    os.environ.update(J=tmp,R=str(copy/'development'))
    if (pathlib.Path(os.environ['ROOT'])/'packages/lang/bin/ladec').exists():
        subprocess.run(['bash','build.sh'],check=True)
    for args in [['node','replay.mjs','dev'],['node','replay.mjs','test'],['node','summary.mjs'],['node','host_sensitivity.mjs'],['node','plot.mjs'],['node','orders.mjs']]:
        subprocess.run(args,check=True)
    for f in (source/'results').glob('*.tsv'):
        if f.name!='time.tsv' and f.read_bytes()!=(copy/'results'/f.name).read_bytes():
            raise ValueError(f"Replay mismatch {f.name}")
    for key in ('watchdog.json','index.html'):
        if (source/'results'/key).read_bytes()!=(copy/'results'/key).read_bytes():raise ValueError(key)
    print("Verified submitted answers, original prompts, selection, held-out scores and costs.")
PY
