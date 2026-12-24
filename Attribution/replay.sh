#!/bin/bash
set -eu
cd "$(dirname "$0")"
export X=${X:-"$(cd ../Prospective && pwd)"}
base=${J:-/tmp/cm-$(id -u)-1224}
export CL=${CL:-"$base/slice"} PY=${PY:-"$base/env/bin/python"} COMPILER=${COMPILER:-"$base/ladec"}
export ROOT=${ROOT:-$PWD/../../lade}
export PYTHONDONTWRITEBYTECODE=1
(cd "$X";shasum -a 256 -c manifest.sha256 >/dev/null)
(cd "$CL";shasum -a 256 -c "$X/cl.sha256" >/dev/null)
"$PY" - <<'PY'
import os,tempfile,subprocess,pathlib
with tempfile.TemporaryDirectory() as scratch:
 os.environ["J"]=scratch
 root=pathlib.Path(os.environ['ROOT'])
 if (root/'packages/lang/bin/ladec').exists():
  subprocess.run([root/'packages/lang/bin/ladec','attribution.lade','--target','ts','--out-dir',scratch],check=True)
  subprocess.run([root/'node_modules/.bin/esbuild',scratch+'/attribution.ts','--bundle','--format=esm','--platform=node','--outfile=attribution.mjs'],check=True)
 subprocess.run(['node','compare.mjs'],check=True)
PY
