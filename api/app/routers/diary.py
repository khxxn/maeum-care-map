from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app import store
from app.domain.risk import EMERGENCY_CONTACTS, detect_risk
from app.llm.client import analyze, talk

router = APIRouter(prefix="/diary", tags=["diary"])


class DiaryIn(BaseModel):
    text: str
    image_b64: str | None = None
    diary_id: str | None = None  # mock fixture 키
    kid_id: str | None = None  # 있으면 분석 결과(태그·시간대만)를 시연 기록에 남긴다
    # 아이가 고른 기분 버튼 이름만 받는다(자유 글은 422)
    mood: Literal["좋아", "그냥 그래", "슬퍼", "화나", "걱정돼"] | None = None


class DiaryOut(BaseModel):
    risk: bool
    emergency_contacts: list[dict] = []
    empathy_reply: str
    tags: list[str] = []  # 아동 화면에는 표시하지 않는다


@router.post("/analyze", response_model=DiaryOut)
def analyze_diary(body: DiaryIn) -> DiaryOut:
    risk = detect_risk(body.text)  # 1. 위험 발화 먼저, LLM 없이
    if risk.is_risk:
        return DiaryOut(
            risk=True,
            emergency_contacts=EMERGENCY_CONTACTS,
            empathy_reply="이야기해 줘서 정말 고마워. 지금 도와줄 수 있는 어른들이 있어.",
        )
    result = analyze(body.text, body.image_b64, body.diary_id)
    if body.kid_id:
        store.save(body.kid_id, list(result.tags), result.time_slot, mood=body.mood)
    return DiaryOut(risk=False, empathy_reply=result.empathy_reply, tags=list(result.tags))


class Turn(BaseModel):
    role: Literal["child", "pogeun"]
    text: str


class TalkIn(BaseModel):
    history: list[Turn]
    image_b64: str | None = None


class TalkOut(BaseModel):
    risk: bool
    emergency_contacts: list[dict] = []
    message: str = ""
    done: bool = False
    step: int = 0


@router.post("/talk", response_model=TalkOut)
def talk_turn(body: TalkIn) -> TalkOut:
    # 1. 위험어 사전이 먼저. LLM이 죽어 있어도 안내는 나간다. 보호자 의심 여부는 응답에 싣지 않는다.
    if any(detect_risk(t.text).is_risk for t in body.history if t.role == "child"):
        return TalkOut(risk=True, emergency_contacts=EMERGENCY_CONTACTS)
    try:
        out = talk([t.model_dump() for t in body.history], body.image_b64)
    except Exception as e:
        raise HTTPException(status_code=503, detail="talk unavailable") from e
    if out.get("risk_flag"):  # 그림(Vision)에서 나온 신호
        return TalkOut(risk=True, emergency_contacts=EMERGENCY_CONTACTS)
    return TalkOut(risk=False, message=out["message"], done=out["done"], step=out["step"])
