"""LLM 호출은 이 파일 한 곳에서만 한다.

- mock(기본): data/seed/llm_fixtures.json 의 저장 응답을 돌려준다. 개발·테스트용, 비용 0.
- live: Gemini(google-genai). JSON만 받아 schema.py 모델로 검증한 뒤 쓴다.
실패하면 항상 FALLBACK·대본 질문으로 폴백한다(시연 중단 방지).
"""

import base64
import json
import logging

from google import genai
from google.genai import types

from app.config import SEED_DIR, settings
from app.domain.tags import keyword_tags
from app.llm.schema import DiaryAnalysis, DrawingFeatures, TalkReply, drop_ungrounded

log = logging.getLogger(__name__)

FALLBACK_REPLY = "오늘 이야기를 들려줘서 고마워. 그 기분, 같이 구겨서 버려 볼까?"
FALLBACK = DiaryAnalysis(empathy_reply=FALLBACK_REPLY)

_FIXTURES: dict = json.loads((SEED_DIR / "llm_fixtures.json").read_text(encoding="utf-8"))


def _mock(diary_id: str | None) -> dict | None:
    return _FIXTURES.get(diary_id or "")


DEFAULT_MODEL = "gemini-3.5-flash-lite"
RULES = (
    "진단명·낙인 표현(우울증, ADHD, 학대, 장애 등)과 점수·평가는 절대 쓰지 않는다. "
    "아이를 탓하지 않는다. 답은 지정한 JSON 하나만 낸다."
)
ANALYZE_SYSTEM = (
    "너는 초등학생 그림일기를 읽는 분석기다. " + RULES + " "
    "아래 JSON 스키마를 따른다. tags는 스키마의 목록 안에서만 고른다. "
    "emotions.evidence는 일기 글에 있는 표현을 그대로 옮긴다(글이 없으면 emotions는 빈 목록). "
    "drawing은 그림에서 보이는 것만 채운다. "
    "empathy_reply는 아이에게 하는 다정한 반말 한 문장(120자 이내).\n"
    + json.dumps(DiaryAnalysis.model_json_schema(), ensure_ascii=False)
)
TALK_SYSTEM = (
    "너는 아이 곁의 다정한 친구 '포근이'다. 초등학생에게 짧은 반말로 한두 문장만 말한다. "
    + RULES
    + " "
    '형식: {"message": string, "risk_flag": boolean}. '
    "risk_flag는 그림에 아이가 맞거나 다치는 장면처럼 어른의 도움이 꼭 필요해 보일 때만 true."
)
TOPICS = [
    "그림에 무엇을 그렸는지",
    "그때 누구랑 같이 있었는지",
    "오늘 밥은 누구랑 먹었는지",
    "그때 마음에 이름을 붙여 보자고 하고, 말해도 되고 아래 단어에서 골라도 된다고 알려 주기",
]


def _png(image_b64: str) -> types.Part:
    data = image_b64.split(",", 1)[-1]  # 프론트는 data URL("data:image/png;base64,...")로 보낸다
    return types.Part.from_bytes(data=base64.b64decode(data), mime_type="image/png")


def _gemini(system: str, parts: list) -> dict:
    client = genai.Client(api_key=settings.llm_api_key)
    resp = client.models.generate_content(
        model=settings.llm_model or DEFAULT_MODEL,
        contents=parts,
        config=types.GenerateContentConfig(
            system_instruction=system,
            response_mime_type="application/json",
            temperature=0.4,
            http_options=types.HttpOptions(timeout=20_000),  # ms. 시연 중 오래 멈추지 않게
        ),
    )
    return json.loads(resp.text or "")


def _live(text: str, image_b64: str | None) -> dict:
    parts: list = [f"일기 글: {text or '(글 없음, 그림만)'}"]
    if image_b64:
        parts.insert(0, _png(image_b64))
    return _gemini(ANALYZE_SYSTEM, parts)


def _live_talk(
    history: list[dict], image_b64: str | None, features: DrawingFeatures | None, done: bool
) -> TalkReply:
    lines = [f"{'아이' if h['role'] == 'child' else '포근이'}: {h['text']}" for h in history]
    step = sum(1 for h in history if h["role"] == "child")
    task = (
        "아이 이야기에 공감하는 마무리 말을 해. 질문은 하지 마."
        if done
        else f"이번 질문 주제: {TOPICS[step]}. 아이의 앞 답을 짧게 받아 주고 질문 하나만 해."
    )
    prompt = "\n".join(
        ([f"그림 분석: {features.model_dump_json(exclude_none=True)}"] if features else [])
        + ["지금까지 대화:", *(lines or ["(아직 없음)"]), task]
    )
    parts: list = [prompt] if not image_b64 else [_png(image_b64), prompt]
    return TalkReply.model_validate(_gemini(TALK_SYSTEM, parts))


MOCK_QUESTIONS = [
    "그림에 뭘 그렸는지 말해 줄래?",
    "그때 누구랑 같이 있었어?",
    "오늘 밥은 누구랑 먹었어?",
    "그때 마음에 이름을 붙여 볼까? 말해도 되고 골라도 돼.",
]
MOCK_CLOSING = "다 말해 줘서 고마워. 네 이야기를 잘 들었어."


def first_question(d: DrawingFeatures) -> str:
    """그림 특징으로 첫 질문을 고른다. 특징이 없으면 기본 질문."""
    if d.alone_figure:
        return "그림 속에 혼자 있는 친구가 보이네. 무슨 그림인지 말해 줄래?"
    if d.food_present:
        return "그림에 먹을 게 보이네. 무슨 그림인지 말해 줄래?"
    return MOCK_QUESTIONS[0]


def talk(history: list[dict], image_b64: str | None = None) -> dict:
    """포근이 대화 한 턴. 질문 4개 뒤 공감 답으로 끝난다.

    mock은 대본 질문, live는 Gemini. live가 실패하면 대본 질문으로 이어 간다.
    """
    step = sum(1 for h in history if h["role"] == "child")
    done = step >= len(MOCK_QUESTIONS)
    # 그림은 첫 턴에만 온다. 분석이 실패해도 analyze가 FALLBACK을 줘서 기본 질문
    features = None
    if step == 0 and image_b64:
        features = analyze("", image_b64, diary_id="drawing").drawing
    if done:
        reply = TalkReply(message=MOCK_CLOSING)
    elif features:
        reply = TalkReply(message=first_question(features))
    else:
        reply = TalkReply(message=MOCK_QUESTIONS[step])
    if settings.llm_mode == "live":
        try:
            reply = _live_talk(history, image_b64 if step == 0 else None, features, done)
        except Exception:
            log.exception("live talk 실패 — 대본 질문으로 폴백")
    return {
        "message": reply.message,
        "done": done,
        "step": min(step, len(MOCK_QUESTIONS)),
        "risk_flag": reply.risk_flag,  # 그림에서 도움이 필요해 보이면 True. mock은 항상 False
    }


def analyze(text: str, image_b64: str | None = None, diary_id: str | None = None) -> DiaryAnalysis:
    try:
        raw = _mock(diary_id) if settings.llm_mode == "mock" else _live(text, image_b64)
        if raw is None:
            return _fallback(text)
        return drop_ungrounded(DiaryAnalysis.model_validate(raw), text)
    except Exception:
        return _fallback(text)


def _fallback(text: str) -> DiaryAnalysis:
    """AI 결과가 없을 때: 기본 공감 문구 + 원문에 그대로 있는 근거 표현으로만 태그."""
    return FALLBACK.model_copy(update={"tags": keyword_tags(text)})
