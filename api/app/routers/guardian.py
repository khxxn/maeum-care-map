from collections import Counter
from datetime import date, timedelta

from fastapi import APIRouter
from pydantic import BaseModel

from app import store
from app.domain.signal import WINDOW_DAYS, TagRecord, signal_levels
from app.domain.tags import Tag

router = APIRouter(prefix="/guardian", tags=["guardian"])


class TagCount(BaseModel):
    tag: str
    count: int


class SummaryOut(BaseModel):
    level: int  # 0~2. 위험 발화(3)는 보호자 요약에 싣지 않는다(기관 경로)
    tags: list[TagCount] = []
    last_day: str | None = None
    wrote_today: bool = False
    today_mood: str | None = None  # 오늘 마지막 기록의 기분 버튼 이름


@router.get("/{kid_id}/summary", response_model=SummaryOut)
def summary(kid_id: str) -> SummaryOut:
    """14일 누적 태그 횟수와 신호 수준. 원문은 저장도 응답도 하지 않는다."""
    rows = store.rows(kid_id)
    today = date.today()
    start = today - timedelta(days=WINDOW_DAYS - 1)
    records = [
        TagRecord(day=date.fromisoformat(r["day"]), tag=Tag(t), time_slot=r["time_slot"])
        for r in rows
        for t in r["tags"]
    ]
    counts = Counter(str(r.tag) for r in records if start <= r.day <= today)
    wrote_today = bool(rows) and rows[-1]["day"] == today.isoformat()
    return SummaryOut(
        level=max(signal_levels(records, today).values()),
        tags=[TagCount(tag=t, count=n) for t, n in counts.most_common()],
        last_day=rows[-1]["day"] if rows else None,
        wrote_today=wrote_today,
        today_mood=rows[-1].get("mood") if wrote_today else None,
    )
