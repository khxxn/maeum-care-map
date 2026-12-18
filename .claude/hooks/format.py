"""PostToolUse 훅: 방금 수정한 파일 하나만 포맷·린트. 남은 에러는 exit 2로 Claude에게 돌려준다."""

import json
import subprocess
import sys
from pathlib import Path

data = json.load(sys.stdin)
f = (data.get("tool_input") or {}).get("file_path")
if not f:
    sys.exit(0)
root = Path(data.get("cwd") or ".").resolve()
path = Path(f).resolve()


def run(cmd: list[str], cwd: Path) -> subprocess.CompletedProcess:
    return subprocess.run(
        cmd,
        cwd=cwd,
        capture_output=True,
        text=True,
        shell=sys.platform == "win32",
        encoding="utf-8",
        errors="replace",
    )


if path.suffix == ".py":
    cwd = root / "api"
    run(["uv", "run", "ruff", "format", str(path)], cwd)
    p = run(["uv", "run", "ruff", "check", "--fix", str(path)], cwd)
elif path.suffix in {".ts", ".tsx"}:
    cwd = root / "web"
    run(["pnpm", "exec", "prettier", "-w", str(path)], cwd)
    p = run(["pnpm", "exec", "eslint", "--fix", str(path)], cwd)
else:
    sys.exit(0)

if p.returncode != 0:
    print("\n".join((p.stdout + p.stderr).strip().splitlines()[-20:]), file=sys.stderr)
    sys.exit(2)
