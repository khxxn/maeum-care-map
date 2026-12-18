import json
from collections import Counter
from datetime import date, timedelta
from functools import cache
from typing import Annotated

from fastapi import APIRouter, Query
from pydantic import BaseModel

from app import store
from app.config import ROOT
from app.domain.eligibility import Household
from app.domain.places import recommend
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
    moods: list[
        str | None
    ] = []  # 14일(오래된 날 → 오늘) 그날 마지막 기분 버튼 이름, 기록 없으면 None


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
        moods=_moods(rows, start),
    )


def _moods(rows: list[dict], start: date) -> list[str | None]:
    by_day = {r["day"]: r.get("mood") for r in rows if r.get("mood")}  # 같은 날은 마지막 기록
    return [by_day.get((start + timedelta(days=i)).isoformat()) for i in range(WINDOW_DAYS)]


WELFARE = ROOT / "data" / "raw" / "seoul-child-youth-welfare.geojson"


@cache
def _features() -> list[dict]:
    return json.loads(WELFARE.read_text(encoding="utf-8"))["features"]


class PlaceOut(BaseModel):
    id: str
    name: str
    type: str
    address: str
    phone: str | None
    lat: float
    lng: float
    distance_km: float
    fit: int
    need: int
    access: int
    avail: int
    tags: list[str]
    open_at_slot: bool | None
    eligibility: str
    hours: str | None
    capacity: int | None


INCOME_KNOWN = {"기초생활수급", "차상위", "중위소득 50% 이하", "해당 없음"}


@router.get("/{kid_id}/places", response_model=list[PlaceOut])
def places(
    kid_id: str,
    # 신호 수준 2(3회 이상)인 태그. 보호자 앱이 서버 기록과 합친 횟수로 고른다
    tags: Annotated[list[Tag], Query()] = [],  # noqa: B006 FastAPI가 요청마다 새로 만든다
    lat: float = 37.5606,
    lng: float = 126.9966,
    grade: int = 3,
    house_type: str | None = None,
    income: str | None = None,
) -> list[PlaceOut]:
    """태그로 공공데이터 기관을 자격 필터 → 적합도 순. 시간대는 서버 기록에서. 원문은 안 씀."""
    rows = store.rows(kid_id)
    slots = Counter(r["time_slot"] for r in rows if r.get("time_slot"))
    household = Household(
        grade=grade,
        sigungu="",
        household_type=None if house_type in (None, "모름") else house_type,
        income_band=income if income in INCOME_KNOWN else None,
    )
    recs = recommend(
        _features(),
        list(dict.fromkeys(tags)),
        slots.most_common(1)[0][0] if slots else None,
        (lat, lng),
        household,
    )
    return [PlaceOut(**{**r.__dict__, "tags": list(r.tags)}) for r in recs]
