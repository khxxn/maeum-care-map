import pytest

from app.domain.fit_score import Facility, fit_score, pin_color


def center(**kw):
    base = dict(
        id="c1",
        name="센터",
        kind="child_center",
        distance_km=0.8,
        serves_area=True,
        open_at_slot=None,
        capacity=29,
        current=25,
    )
    base.update(kw)
    return Facility(**base)


def test_plan_example_is_90():
    # 계획서 예시: 영역 일치 40 + 운영시간 모름 10 + 1km 이내 25 + 잔여 정원 15 = 90
    r = fit_score(center())
    assert r.score == 90
    assert "운영시간 확인 필요" in r.notes


@pytest.mark.parametrize("km,expected", [(1.0, 25), (1.5, 15), (2.0, 15), (3.0, 5)])
def test_access(km, expected):
    assert fit_score(center(distance_km=km)).access == expected


def test_full_center_has_no_availability():
    assert fit_score(center(capacity=10, current=10)).avail == 0


def test_unknown_capacity_is_5():
    assert fit_score(center(capacity=None)).avail == 5


def test_non_center_full_availability():
    f = center(kind="meal_store", capacity=None, current=None, open_at_slot=True)
    assert fit_score(f).score == 100


@pytest.mark.parametrize(
    "s,c", [(95, "red"), (90, "red"), (70, "orange"), (50, "yellow"), (49, None)]
)
def test_pin_color(s, c):
    assert pin_color(s) == c
