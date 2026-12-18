"""공공데이터 기관(GeoJSON) → 자격 필터 → 적합도 순 추천.

배점은 fit_score.py(docs/scoring.md) 그대로.
"""

import math
from dataclasses import dataclass

from app.domain.eligibility import Household, eligibility
from app.domain.fit_score import Facility, fit_score
from app.domain.tags import Tag

# 상황 태그 → 돕는 기관 유형 (docs/tags.md 'MVP 안내').
# web/src/guardian/welfare.ts 와 같은 표.
TAG_TYPES: dict[Tag, tuple[str, ...]] = {
    Tag.ALONE: ("child_care_center", "kiwoom_center"),
    Tag.EAT_ALONE: ("child_meal_application",),
    Tag.FAMILY_CONFLICT: ("youth_counseling_center",),
    Tag.POSTPONE: ("youth_counseling_center",),
    Tag.PEER_CONFLICT: ("youth_counseling_center",),
    Tag.STUDY_BURDEN: ("youth_counseling_center",),
}

# GeoJSON 유형 → fit_score/eligibility 의 기관 종류
KIND = {
    "child_care_center": "child_center",
    "kiwoom_center": "child_center",
    "child_meal_application": "meal_store",
    "youth_counseling_center": "counseling",
    "out_of_school_youth_center": "counseling",
}

# 기록의 시간대 → 그 시간에 열려 있어야 하는 구간(시:분)
SLOTS = {"afternoon": ("13:00", "18:00"), "오후": ("13:00", "18:00"), "방과": ("13:00", "18:00")}
SLOTS |= {"evening": ("18:00", "20:00"), "저녁": ("18:00", "20:00")}


def slot_range(slot: str | None) -> tuple[str, str] | None:
    return next((r for k, r in SLOTS.items() if slot and k in slot), None)


def _hm(s: str | None) -> str | None:
    if not s:
        return None
    s = s.replace(":", "")
    return f"{s[:2]}:{s[2:4]}" if len(s) >= 4 else None


def open_at(service: dict, slot: str | None) -> bool | None:
    """반복 시간대에 운영? 시간대나 운영시간을 모르면 None."""
    r = slot_range(slot)
    a, b = _hm(service.get("weekday_open")), _hm(service.get("weekday_close"))
    if r is None or a is None or b is None:
        return None
    return a <= r[0] and b >= r[1]


def distance_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    """[위도, 경도] 두 점 거리(km), 하버사인."""
    r = math.pi / 180
    h = (
        math.sin((b[0] - a[0]) * r / 2) ** 2
        + math.cos(a[0] * r) * math.cos(b[0] * r) * math.sin((b[1] - a[1]) * r / 2) ** 2
    )
    return 2 * 6371 * math.asin(math.sqrt(h))


@dataclass(frozen=True)
class Recommendation:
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
    tags: tuple[str, ...]  # 이 기관이 맞는 아이 태그
    open_at_slot: bool | None
    eligibility: str  # eligible | unknown
    hours: str | None  # "09:00~20:00"
    capacity: int | None


def recommend(
    features: list[dict],
    tags: list[Tag],
    slot: str | None,
    center: tuple[float, float],
    household: Household,
    limit: int = 10,
) -> list[Recommendation]:
    """태그에 맞고 자격이 '안 됨'이 아닌 서비스 중 적합도 50 이상, 높은 순(같으면 가까운 순)."""
    out: list[Recommendation] = []
    for f in features:
        lng, lat = f["geometry"]["coordinates"]
        dist = distance_km(center, (lat, lng))
        for s in f["properties"]["services"]:
            matched = tuple(str(t) for t in tags if s["type"] in TAG_TYPES.get(t, ()))
            if not matched:
                continue
            kind = KIND[s["type"]]
            # 급식 신청처는 카드가 없는 가구가 신청하는 곳이라 카드 보유 여부로 거르지 않는다
            elig = "unknown" if kind == "meal_store" else eligibility(kind, household)
            if elig == "ineligible":
                continue
            opened = open_at(s, slot)
            r = fit_score(
                Facility(
                    id=s.get("id") or f["id"],
                    name=s["name"],
                    kind=kind,  # type: ignore[arg-type]
                    distance_km=dist,
                    serves_area=True,
                    open_at_slot=opened,
                    capacity=s.get("capacity"),
                    current=None,  # 공공데이터에 현원이 없다
                )
            )
            if r.score < 50:
                continue
            a, b = _hm(s.get("weekday_open")), _hm(s.get("weekday_close"))
            out.append(
                Recommendation(
                    id=f"{f['id']}:{s['type']}",
                    name=s["name"],
                    type=s["type"],
                    address=s["address"],
                    phone=s.get("phone"),
                    lat=lat,
                    lng=lng,
                    distance_km=round(dist, 2),
                    fit=r.score,
                    need=r.need,
                    access=r.access,
                    avail=r.avail,
                    tags=matched,
                    open_at_slot=opened,
                    eligibility=elig,
                    hours=f"{a}~{b}" if a and b else None,
                    capacity=s.get("capacity"),
                )
            )
    out.sort(key=lambda x: (-x.fit, x.distance_km))
    return out[:limit]
