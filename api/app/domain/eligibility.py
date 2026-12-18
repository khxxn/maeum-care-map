"""공식 이용 자격 필터. 자격을 통과한 기관만 적합도를 계산한다.

TODO(C 담당): 보건복지부·지자체 사업안내의 실제 선정기준으로 RULES를 채운다.
지금 값은 구조 확인용 자리표시이며 실제 기준이 아니다. 근거 문서는 docs/eligibility.md에 적는다.
"""

from dataclasses import dataclass
from typing import Literal

Result = Literal["eligible", "ineligible", "unknown"]


@dataclass(frozen=True)
class Household:
    grade: int  # 초등 학년 1~6
    sigungu: str
    household_type: str | None = None  # 예: "한부모", "맞벌이"
    income_band: str | None = None  # 예: "중위50이하"
    has_meal_card: bool | None = None


def check_meal_card(h: Household) -> Result:
    """급식카드 보유 → 가맹점 안내 가능, 미보유/모름 → 행정복지센터 확인 경로."""
    if h.has_meal_card is True:
        return "eligible"
    return "unknown"


def check_child_center(h: Household) -> Result:
    # TODO: 실제 지역아동센터 이용 아동 선정기준(소득·가구 유형 우선순위) 반영
    if not 1 <= h.grade <= 6:
        return "ineligible"
    if h.income_band is None and h.household_type is None:
        return "unknown"
    return "eligible"


def check_counseling(h: Household) -> Result:
    # 청소년상담복지센터는 별도 소득 기준 없이 이용 가능하다고 가정 — TODO: 근거 확인
    return "eligible"


CHECKS = {
    "child_center": check_child_center,
    "meal_store": check_meal_card,
    "counseling": check_counseling,
}


def eligibility(kind: str, h: Household) -> Result:
    return CHECKS[kind](h)
