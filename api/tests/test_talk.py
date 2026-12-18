import pytest
from fastapi.testclient import TestClient

from app.llm import client as llm_client
from app.main import app
from app.routers import diary

client = TestClient(app)

RISK_ANSWERS = [
    "그냥 다 사라지고 싶어",
    "아빠가 또 때렸어",
    "엄마가 밥을 안 줘",
    "아 빠 가 때 렸 어",  # 띄어쓰기가 섞여도 잡는다
]


def _kill_llm(monkeypatch):
    def boom(*_a, **_k):
        raise RuntimeError("LLM down")

    monkeypatch.setattr(diary, "talk", boom)


@pytest.mark.parametrize("text", RISK_ANSWERS)
def test_risk_answer_returns_emergency_even_if_llm_is_dead(monkeypatch, text):
    _kill_llm(monkeypatch)
    r = client.post("/diary/talk", json={"history": [{"role": "child", "text": text}]})
    assert r.status_code == 200
    body = r.json()
    assert body["risk"] is True
    assert {c["tel"] for c in body["emergency_contacts"]} == {"1388", "112", "109"}


def test_risk_anywhere_in_history_counts(monkeypatch):
    _kill_llm(monkeypatch)
    history = [
        {"role": "pogeun", "text": "그림에 뭘 그렸는지 말해 줄래?"},
        {"role": "child", "text": "집에서 맞았어"},
        {"role": "pogeun", "text": "그때 누구랑 같이 있었어?"},
        {"role": "child", "text": "혼자 있었어"},
    ]
    assert client.post("/diary/talk", json={"history": history}).json()["risk"] is True


def test_response_never_exposes_guardian_suspicion_or_analysis():
    body = {"history": [{"role": "child", "text": "아빠가 또 때렸어"}]}
    r = client.post("/diary/talk", json=body).json()
    assert set(r) == {"risk", "emergency_contacts", "message", "done", "step"}
    assert "guardian" not in str(r).lower()


def test_drawing_risk_flag_from_vision_goes_to_help(monkeypatch):
    flagged = {"message": "", "done": False, "step": 0, "risk_flag": True}
    monkeypatch.setattr(diary, "talk", lambda *_a, **_k: flagged)
    r = client.post("/diary/talk", json={"history": [], "image_b64": "x"}).json()
    assert r["risk"] is True and r["emergency_contacts"]


def test_normal_flow_asks_four_questions_then_empathy():
    history: list[dict] = []
    for step in range(4):
        r = client.post("/diary/talk", json={"history": history}).json()
        assert r["risk"] is False and r["done"] is False and r["step"] == step
        history += [
            {"role": "pogeun", "text": r["message"]},
            {"role": "child", "text": "친구랑 놀았어"},
        ]
    last = client.post("/diary/talk", json={"history": history}).json()
    assert last["done"] is True and last["step"] == 4 and last["message"]


def test_first_question_uses_drawing_analysis():
    r = client.post("/diary/talk", json={"history": [], "image_b64": "x"}).json()
    assert r["step"] == 0 and "혼자 있는 친구" in r["message"]


def test_drawing_analysis_failure_falls_back_to_default_question(monkeypatch):
    def boom(*_a, **_k):
        raise RuntimeError("vision down")

    monkeypatch.setattr(llm_client, "_mock", boom)
    r = client.post("/diary/talk", json={"history": [], "image_b64": "x"}).json()
    assert r["message"] == llm_client.MOCK_QUESTIONS[0]


def test_llm_failure_without_risk_is_503_so_client_can_retry(monkeypatch):
    _kill_llm(monkeypatch)
    r = client.post("/diary/talk", json={"history": []})
    assert r.status_code == 503
