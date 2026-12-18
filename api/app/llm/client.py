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


def analyze(text: str, image_b64: str | None = None, diary_id: str | None = None) -> DiaryAnalysis:
    try:
        raw = _mock(diary_id) if settings.llm_mode == "mock" else _live(text, image_b64)
        if raw is None:
            return FALLBACK
        return drop_ungrounded(DiaryAnalysis.model_validate(raw), text)
    except Exception:
        return FALLBACK
