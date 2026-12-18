"""Stop 훅: 작업을 끝내기 전에 전체 검사. 실패하면 exit 2로 Claude가 계속 고치게 한다.

무한 루프 방지: 이미 한 번 막았으면(stop_hook_active) 통과시키고 사람이 판단한다.
코드 변경이 없으면(git diff 비어 있음) 검사하지 않는다.
"""

import json
import subprocess
import sys
from pathlib import Path

data = json.load(sys.stdin)
if data.get("stop_hook_active"):
    sys.exit(0)
root = Path(data.get("cwd") or ".").resolve()
diff = subprocess.run(
    ["git", "status", "--porcelain", "api", "web"], cwd=root, capture_output=True, text=True
).stdout.strip()
if not diff:
    sys.exit(0)
p = subprocess.run([sys.executable, str(root / "scripts" / "check.py"), "--quiet"], cwd=root)
sys.exit(2 if p.returncode else 0)
