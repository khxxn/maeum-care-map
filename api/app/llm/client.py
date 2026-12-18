"""LLM 호출은 이 파일 한 곳에서만 한다.

- mock(기본): data/seed/llm_fixtures.json 의 저장 응답을 돌려준다. 개발·테스트용, 비용 0.
- live: 실제 LLM API. TODO(B 담당): 사용할 제공사 SDK를 연결하고 DiaryAnalysis JSON만 받게 한다.
실패하면 항상 FALLBACK을 돌려준다(시연 중단 방지).
"""

import json

from app.config import SEED_DIR, settings
from app.llm.schema import DiaryAnalysis, drop_ungrounded

FALLBACK_REPLY = "오늘 이야기를 들려줘서 고마워. 그 기분, 같이 구겨서 버려 볼까?"
FALLBACK = DiaryAnalysis(empathy_reply=FALLBACK_REPLY)

_FIXTURES: dict = json.loads((SEED_DIR / "llm_fixtures.json").read_text(encoding="utf-8"))


def _mock(diary_id: str | None) -> dict | None:
    return _FIXTURES.get(diary_id or "")


def _live(text: str, image_b64: str | None) -> dict:
    raise NotImplementedError("LLM live 모드 미구현 — app/llm/client.py 참고")


MOCK_QUESTIONS = [
    "그림에 뭘 그렸는지 말해 줄래?",
    "그때 누구랑 같이 있었어?",
    "오늘 밥은 누구랑 먹었어?",
    "그때 마음에 이름을 붙여 볼까? 말해도 되고 골라도 돼.",
]
MOCK_CLOSING = "다 말해 줘서 고마워. 네 이야기를 잘 들었어."


def talk(history: list[dict], image_b64: str | None = None) -> dict:
    """포근이 대화 한 턴. 질문 4개 뒤 공감 답으로 끝난다. 실패하면 예외(호출자가 503)."""
    if settings.llm_mode != "mock":
        raise NotImplementedError("LLM live 모드 미구현 — app/llm/client.py 참고")
    step = sum(1 for h in history if h["role"] == "child")
    done = step >= len(MOCK_QUESTIONS)
    return {
        "message": MOCK_CLOSING if done else MOCK_QUESTIONS[step],
        "done": done,
        "step": min(step, len(MOCK_QUESTIONS)),
        "risk_flag": False,  # Vision이 그림에서 학대 의심을 찾으면 True (live에서 채운다)
    }


def analyze(text: str, image_b64: str | None = None, diary_id: str | None = None) -> DiaryAnalysis:
    try:
        raw = _mock(diary_id) if settings.llm_mode == "mock" else _live(text, image_b64)
        if raw is None:
            return FALLBACK
        return drop_ungrounded(DiaryAnalysis.model_validate(raw), text)
    except Exception:
        return FALLBACK
