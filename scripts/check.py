"""전체 검사 (OS 무관). `make check` 또는 `uv run --no-project python scripts/check.py`.

--quiet: 실패한 단계의 마지막 20줄만 출력 (Claude Code 훅용, 토큰 절약)
"""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WIN = sys.platform == "win32"
STEPS = [
    ("ruff", "api", "uv run ruff check ."),
    ("ruff format", "api", "uv run ruff format --check ."),
    ("pytest", "api", "uv run pytest -q"),
    ("tsc", "web", "pnpm typecheck"),
    ("eslint", "web", "pnpm lint"),
    ("vitest", "web", "pnpm test --run"),
]


def main() -> int:
    quiet = "--quiet" in sys.argv
    for name, cwd, cmd in STEPS:
        p = subprocess.run(
            cmd,
            cwd=ROOT / cwd,
            shell=True,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if p.returncode != 0:
            out = (p.stdout + p.stderr).strip().splitlines()
            print(f"[FAIL] {name} ({cwd}: {cmd})", file=sys.stderr)
            print("\n".join(out[-20:] if quiet else out), file=sys.stderr)
            return 2 if quiet else 1
        if not quiet:
            print(f"[ok] {name}")
    if not quiet:
        print("make check 통과")
    return 0


if __name__ == "__main__":
    sys.exit(main())
