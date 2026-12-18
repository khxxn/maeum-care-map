from fastapi.testclient import TestClient

from app.llm.client import FALLBACK_REPLY
from app.main import app

client = TestClient(app)


def test_risk_returns_emergency_without_llm():
    r = client.post("/diary/analyze", json={"text": "죽고 싶어"}).json()
    assert r["risk"] is True
    assert {c["tel"] for c in r["emergency_contacts"]} == {"1388", "112", "109"}


def test_mock_fixture():
    r = client.post(
        "/diary/analyze",
        json={"text": "학교 끝나고 집에 혼자 있었어.", "diary_id": "d-alone-01"},
    ).json()
    assert r["tags"] == ["#혼자있음"]


def test_unknown_diary_falls_back():
    r = client.post("/diary/analyze", json={"text": "오늘은 그냥 그랬어"}).json()
    assert r["empathy_reply"] == FALLBACK_REPLY
