"""위험 발화 규칙 기반 검사. LLM보다 먼저, LLM 없이도 동작해야 한다.

재현율 우선: 애매하면 위험으로 본다. 사전은 data/seed/risk_terms.json 에서 관리.
"""

import json
from dataclasses import dataclass
from enum import StrEnum

from app.config import SEED_DIR


class RiskKind(StrEnum):
    SELF_HARM = "self_harm"
    ABUSE = "abuse"
    VIOLENCE = "violence"


EMERGENCY_CONTACTS = [
    {"name": "청소년상담 1388", "tel": "1388"},
    {"name": "아동학대 신고 112", "tel": "112"},
    {"name": "자살예방상담 109", "tel": "109"},
]


@dataclass(frozen=True)
class RiskResult:
    is_risk: bool
    kinds: tuple[RiskKind, ...] = ()
    matched: tuple[str, ...] = ()
    guardian_suspected: bool = False  # 보호자 가해 의심 → 보호자에게 알리지 않음


def _load_terms() -> dict:
    return json.loads((SEED_DIR / "risk_terms.json").read_text(encoding="utf-8"))


_TERMS = _load_terms()


def _normalize(text: str) -> str:
    return "".join(text.split())


def detect_risk(text: str) -> RiskResult:
    norm = _normalize(text)
    kinds: list[RiskKind] = []
    matched: list[str] = []
    for kind in RiskKind:
        for term in _TERMS[kind.value]:
            if _normalize(term) in norm:
                matched.append(term)
                if kind not in kinds:
                    kinds.append(kind)
    guardian = bool(kinds) and any(_normalize(w) in norm for w in _TERMS["guardian_words"])
    if RiskKind.ABUSE not in kinds:
        guardian = False
    return RiskResult(bool(kinds), tuple(kinds), tuple(matched), guardian)
