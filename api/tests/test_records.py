from datetime import date, timedelta

from fastapi.testclient import TestClient

from app import store
from app.domain.tags import Tag
from app.main import app

client = TestClient(app)
TEXT = "학교 끝나고 집에 혼자 있었어."


def _write(kid="seojun"):
    body = {"text": TEXT, "diary_id": "d-alone-01", "kid_id": kid, "mood": "걱정돼"}
    assert client.post("/diary/analyze", json=body).status_code == 200


def test_saved_record_shows_in_summary_without_raw_text():
    _write()
    s = client.get("/guardian/seojun/summary").json()
    assert s["level"] == 1 and s["last_day"] == str(date.today())
    assert s["tags"] == [{"tag": "#혼자있음", "count": 1}]
    assert s["wrote_today"] is True and s["today_mood"] == "걱정돼"
    assert TEXT not in store.PATH.read_text(encoding="utf-8")  # 원문은 저장하지 않는다
    assert "혼자 있었어" not in store.PATH.read_text(encoding="utf-8")  # 근거 문장도


def test_three_times_is_level_2_and_kids_are_separate():
    for _ in range(3):
        _write()
    assert client.get("/guardian/seojun/summary").json()["level"] == 2
    empty = {
        "level": 0,
        "tags": [],
        "last_day": None,
        "wrote_today": False,
        "today_mood": None,
        "moods": [None] * 14,
    }
    assert client.get("/guardian/jimin/summary").json() == empty


def test_old_records_fall_out_of_14_day_window():
    store.save("seojun", [Tag.ALONE], None, day=date.today() - timedelta(days=20))
    assert client.get("/guardian/seojun/summary").json()["tags"] == []


def test_no_kid_id_or_risk_saves_nothing():
    client.post("/diary/analyze", json={"text": TEXT, "diary_id": "d-alone-01"})
    client.post("/diary/analyze", json={"text": "죽고 싶어", "kid_id": "seojun"})
    assert store.rows("seojun") == []


def test_mood_must_be_a_button_name_not_free_text():
    body = {"text": TEXT, "kid_id": "seojun", "mood": "엄마랑 싸웠어"}
    assert client.post("/diary/analyze", json=body).status_code == 422
