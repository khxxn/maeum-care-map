from app.domain.eligibility import Household
from app.domain.places import open_at, recommend
from app.domain.tags import Tag

CENTER = (37.5606, 126.9966)
HOUSE = Household(grade=2, sigungu="중구", household_type="한부모")


def feat(fid, lat, lng, *services):
    return {
        "id": fid,
        "geometry": {"coordinates": [lng, lat]},
        "properties": {"services": list(services)},
    }


KIWOOM = {
    "id": "k1",
    "type": "kiwoom_center",
    "name": "키움",
    "address": "중구",
    "phone": None,
    "weekday_open": "0900",
    "weekday_close": "2000",
    "capacity": 25,
}
MEAL = {"type": "child_meal_application", "name": "필동주민센터", "address": "중구", "phone": None}
COUNSEL = {"type": "youth_counseling_center", "name": "상담", "address": "중구", "phone": "02-1"}


def test_운영시간과_시간대():
    assert open_at(KIWOOM, "weekday_afternoon") is True
    assert open_at({**KIWOOM, "weekday_close": "1700"}, "weekday_afternoon") is False
    assert open_at(KIWOOM, None) is None
    assert open_at(MEAL, "저녁") is None


def test_태그에_맞는_곳만_배점표대로():
    fs = [
        feat("a", 37.5606, 127.0110, KIWOOM),  # 약 1.27km
        feat("b", 37.5610, 126.9970, MEAL),  # 1km 안
        feat("c", 37.5600, 126.9960, COUNSEL),  # 태그 안 맞음
    ]
    out = recommend(fs, [Tag.ALONE, Tag.EAT_ALONE], "weekday_afternoon", CENTER, HOUSE)
    assert [r.type for r in out] == ["child_meal_application", "kiwoom_center"]
    meal, kiwoom = out
    # 급식 신청처: 영역 40 + 운영시간 모름 10 + 1km 25 + 15
    assert (meal.fit, meal.need, meal.access, meal.avail) == (90, 50, 25, 15)
    # 키움: 영역 40 + 시간대 운영 20 + 2km 15 + 현원 모름 5
    assert (kiwoom.fit, kiwoom.need, kiwoom.access, kiwoom.avail) == (80, 60, 15, 5)
    assert kiwoom.tags == ("#혼자있음",) and kiwoom.hours == "09:00~20:00"


def test_자격이_안_되면_뺀다():
    out = recommend(
        [feat("a", 37.5606, 127.0, KIWOOM)],
        [Tag.ALONE],
        None,
        CENTER,
        Household(grade=7, sigungu="중구"),
    )
    assert out == []
