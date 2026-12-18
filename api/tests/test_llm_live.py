"""live(Gemini) 경로. 네트워크 없이 _gemini를 바꿔 끼워 검사한다."""

import base64

import pytest

from app.llm import client as llm


@pytest.fixture
def live(monkeypatch):
    monkeypatch.setattr(llm.settings, "llm_mode", "live")
    calls: list[tuple[str, list]] = []

    def use(reply):
        def fake(system, parts):
            calls.append((system, parts))
            if isinstance(reply, Exception):
                raise reply
            return reply(system) if callable(reply) else reply

        monkeypatch.setattr(llm, "_gemini", fake)
        return calls

    return use


def test_live_talk_uses_gemini_message_and_drawing_risk(live):
    calls = live(
        lambda system: (
            {"drawing": {"alone_figure": True}}
            if system == llm.ANALYZE_SYSTEM
            else {"message": "파란 하늘이네! 뭘 그렸어?", "risk_flag": True}
        )
    )
    out = llm.talk([], "data:image/png;base64," + base64.b64encode(b"png").decode())
    assert out["message"] == "파란 하늘이네! 뭘 그렸어?" and out["risk_flag"] is True
    talk_prompt = calls[-1][1][-1]
    assert "alone_figure" in talk_prompt  # 그림 분석 결과가 대화에 들어간다


def test_live_failure_falls_back_to_scripted_question(live):
    live(RuntimeError("gemini down"))
    history = [{"role": "pogeun", "text": "q"}, {"role": "child", "text": "친구랑 놀았어"}]
    out = llm.talk(history)
    assert out["message"] == llm.MOCK_QUESTIONS[1] and out["risk_flag"] is False


def test_live_diagnosis_words_are_rejected(live):
    live({"message": "혹시 우울증일까?", "risk_flag": False})
    assert llm.talk([])["message"] == llm.MOCK_QUESTIONS[0]


def test_live_analyze_falls_back_on_bad_json(live):
    live({"tags": ["#없는태그"]})
    assert llm.analyze("오늘 놀았어").empathy_reply == llm.FALLBACK_REPLY


def test_png_accepts_data_url():
    part = llm._png("data:image/png;base64," + base64.b64encode(b"abc").decode())
    assert part.inline_data.data == b"abc"
