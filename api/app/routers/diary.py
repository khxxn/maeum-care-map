from fastapi import APIRouter
from pydantic import BaseModel

from app.domain.risk import EMERGENCY_CONTACTS, detect_risk
from app.llm.client import analyze

router = APIRouter(prefix="/diary", tags=["diary"])


class DiaryIn(BaseModel):
    text: str
    image_b64: str | None = None
    diary_id: str | None = None  # mock fixture 키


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
    return DiaryOut(risk=False, empathy_reply=result.empathy_reply, tags=list(result.tags))
