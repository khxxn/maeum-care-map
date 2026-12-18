"""시연용 기록 저장. 아동 원문·그림·근거 문장은 넣지 않는다 — 날짜·태그·시간대만.

shortcut: JSONL 파일 하나. PostgreSQL 작업(docs/decisions.md)이 들어오면 이 파일만 교체.
"""

import json
from datetime import date

from app.config import ROOT
from app.domain.tags import Tag

PATH = ROOT / "data" / "demo_records.jsonl"


def save(
    kid_id: str,
    tags: list[Tag],
    time_slot: str | None,
    day: date | None = None,
    mood: str | None = None,
) -> None:
    row = {
        "kid_id": kid_id,
        "day": (day or date.today()).isoformat(),
        "tags": [str(t) for t in tags],
        "time_slot": time_slot,
        "mood": mood,  # 아이가 고른 기분 버튼 이름(자유 글 아님)
    }
    PATH.parent.mkdir(parents=True, exist_ok=True)
    with PATH.open("a", encoding="utf-8") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")


def rows(kid_id: str) -> list[dict]:
    if not PATH.exists():
        return []
    lines = PATH.read_text(encoding="utf-8").splitlines()
    return [r for r in map(json.loads, filter(None, lines)) if r["kid_id"] == kid_id]
