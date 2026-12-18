"""LLM 출력 스키마. LLM 응답은 반드시 여기서 검증한 뒤에만 쓴다."""

from typing import Literal

from pydantic import BaseModel, Field

from app.domain.tags import Tag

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


def drop_ungrounded(a: DiaryAnalysis, text: str) -> DiaryAnalysis:
    """근거 표현이 원문에 없는 감정은 버린다(환각 방지)."""
    kept = [e for e in a.emotions if e.evidence in text]
    return a.model_copy(update={"emotions": kept})
