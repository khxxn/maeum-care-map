"""기관 적합도(%) = 필요 일치도(60) + 접근성(25) + 이용 가능성(15). 기준값은 docs/scoring.md."""

from dataclasses import dataclass
from typing import Literal

Kind = Literal["child_center", "meal_store", "counseling"]


@dataclass(frozen=True)
class Facility:
    id: str
    name: str
    kind: Kind
    distance_km: float
    serves_area: bool  # 신호 영역과 서비스 일치
    open_at_slot: bool | None  # 반복 시간대에 운영? None=운영시간 모름
    capacity: int | None = None
    current: int | None = None


@dataclass(frozen=True)
class FitResult:
    score: int
    need: int
    access: int
    avail: int
    notes: tuple[str, ...]


def need_score(f: Facility) -> tuple[int, list[str]]:
    notes: list[str] = []
    s = 40 if f.serves_area else 0
    if f.open_at_slot is None:
        s += 10
        notes.append("운영시간 확인 필요")
    elif f.open_at_slot:
        s += 20
    return s, notes


def access_score(distance_km: float) -> int:
    if distance_km <= 1:
        return 25
    if distance_km <= 2:
        return 15
    return 5


def avail_score(f: Facility) -> tuple[int, list[str]]:
    if f.kind != "child_center":
        return 15, []
    if f.capacity is None or f.current is None:
        return 5, ["정원 정보 없음, 전화 확인 필요"]
    return (15, []) if f.capacity - f.current >= 1 else (0, ["잔여 정원 없음"])


def fit_score(f: Facility) -> FitResult:
    need, n1 = need_score(f)
    access = access_score(f.distance_km)
    avail, n2 = avail_score(f)
    return FitResult(need + access + avail, need, access, avail, tuple(n1 + n2))


def pin_color(score: int) -> str | None:
    if score >= 90:
        return "red"
    if score >= 70:
        return "orange"
    if score >= 50:
        return "yellow"
    return None
