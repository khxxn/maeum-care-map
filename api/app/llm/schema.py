"""LLM 출력 스키마. LLM 응답은 반드시 여기서 검증한 뒤에만 쓴다."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

from app.domain.tags import Tag

# 아이·보호자에게 나가는 AI 문장에 쓰면 안 되는 진단·낙인 표현(AGENTS.md 도메인 규칙)
DIAGNOSIS_WORDS = ("우울증", "ADHD", "학대", "장애", "트라우마", "정신병")


def no_diagnosis(text: str) -> str:
    if any(w in text for w in DIAGNOSIS_WORDS):
        raise ValueError("진단·낙인 표현이 들어간 문장")
    return text


EmotionKind = Literal["기쁨", "슬픔", "화남", "무서움", "외로움", "심심함", "걱정", "편안함"]


class Emotion(BaseModel):
    kind: EmotionKind
    polarity: Literal["positive", "negative", "neutral"]
    evidence: str = Field(min_length=1, description="원문에 그대로 있는 표현")


class DrawingFeatures(BaseModel):
    main_colors: list[str] = []
    dark_ratio: Literal["low", "mid", "high"] | None = None
    people_count: int | None = None
    alone_figure: bool | None = None
    place: str | None = None
    food_present: bool | None = None


class DiaryAnalysis(BaseModel):
    tags: list[Tag] = []
    emotions: list[Emotion] = []
    time_slot: str | None = None
    drawing: DrawingFeatures = DrawingFeatures()
    empathy_reply: str = Field(default="", max_length=120)

    @field_validator("empathy_reply")
    @classmethod
    def _reply_ok(cls, v: str) -> str:
        return no_diagnosis(v)


class TalkReply(BaseModel):
    """포근이 한 턴(live). risk_flag는 그림에서 아이가 다치는 장면 등이 보일 때만 True."""

    message: str = Field(min_length=1, max_length=200)
    risk_flag: bool = False

    @field_validator("message")
    @classmethod
    def _message_ok(cls, v: str) -> str:
        return no_diagnosis(v)


def drop_ungrounded(a: DiaryAnalysis, text: str) -> DiaryAnalysis:
    """근거 표현이 원문에 없는 감정은 버린다(환각 방지)."""
    kept = [e for e in a.emotions if e.evidence in text]
    return a.model_copy(update={"emotions": kept})
