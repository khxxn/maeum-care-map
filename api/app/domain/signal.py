"""14일 누적 신호 수준(0~3). 기준값은 docs/scoring.md."""

from dataclasses import dataclass
from datetime import date, timedelta

from app.domain.tags import TAG_AREA, Area, Tag

WINDOW_DAYS = 14


@dataclass(frozen=True)
class TagRecord:
    day: date
    tag: Tag
    confirmed: bool = True  # 대화에서 확인되지 않은 태그는 세지 않음
    time_slot: str | None = None  # 예: "weekday_afternoon"


def signal_levels(
    records: list[TagRecord], today: date, risk_detected: bool = False
) -> dict[Area, int]:
    start = today - timedelta(days=WINDOW_DAYS - 1)
    counts = {area: 0 for area in Area}
    for r in records:
        if r.confirmed and start <= r.day <= today:
            counts[TAG_AREA[r.tag]] += 1
    levels = {area: (0 if n == 0 else 1 if n <= 2 else 2) for area, n in counts.items()}
    if risk_detected:
        levels[Area.EMOTION] = 3
    return levels
