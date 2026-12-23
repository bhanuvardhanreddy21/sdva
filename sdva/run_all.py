from pathlib import Path
import json
import subprocess
import sys

root = Path(__file__).resolve().parent
out = root / "outputs"
out.mkdir(exist_ok=True)
results = {}
for script in sorted(root.glob("[0-9][0-9]_*.py")):
    run = subprocess.run([sys.executable, str(script)], cwd=root,
                         text=True, capture_output=True, check=True)
    results[script.stem] = run.stdout.strip()
    print(script.name, run.stdout.strip().replace("\n", " | "))
(out / "results.json").write_text(json.dumps(results, indent=2),
                                  encoding="utf8")
