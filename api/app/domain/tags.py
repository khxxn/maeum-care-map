"""신호 영역과 상황 태그. 단일 출처는 docs/tags.md — 바꾸면 둘 다 고친다."""

import re
from enum import StrEnum


class Area(StrEnum):
    CARE_GAP = "돌봄 공백"
    MEAL = "결식 우려"
    EMOTION = "정서 위기"
    PEER = "또래 관계"
    STUDY = "학업 스트레스"


class Tag(StrEnum):
    ALONE = "#혼자있음"
    EAT_ALONE = "#혼자식사"
    FAMILY_CONFLICT = "#가정갈등"
    POSTPONE = "#미루기반복"
    PEER_CONFLICT = "#또래갈등"
    STUDY_BURDEN = "#학업부담"


# AI가 실패했을 때만 쓰는 근거 표현 사전. 띄어쓰기는 무시하고 원문에 그대로 있을 때만 태그를 붙인다.
# "혼자+먹"은 한 문장 안에 둘 다 있으면 맞음("혼자 라면 먹었어").
KEYWORDS: dict[Tag, tuple[str, ...]] = {
    Tag.ALONE: ("혼자있", "아무도없", "혼자집", "집에혼자"),
    Tag.EAT_ALONE: ("혼자+먹", "혼자+밥", "굶었", "밥을못먹", "밥못먹"),
    Tag.FAMILY_CONFLICT: (
        "엄마랑싸",
        "아빠랑싸",
        "엄마아빠가싸",
        "부모님이싸",
        "엄마한테혼",
        "아빠한테혼",
    ),
    Tag.POSTPONE: ("미뤘", "미루고", "미뤄"),
    Tag.PEER_CONFLICT: ("친구랑싸", "친구랑다퉜", "친구가놀", "놀림", "따돌"),
    Tag.STUDY_BURDEN: ("숙제", "시험", "학원", "받아쓰기"),
}


def keyword_tags(text: str) -> list[Tag]:
    sentences = ["".join(x.split()) for x in re.split(r"[.!?\n]", text)]

    def hit(word: str) -> bool:
        return any(all(p in s for p in word.split("+")) for s in sentences)

    return [t for t, words in KEYWORDS.items() if any(hit(w) for w in words)]


TAG_AREA: dict[Tag, Area] = {
    Tag.ALONE: Area.CARE_GAP,
    Tag.EAT_ALONE: Area.MEAL,
    Tag.FAMILY_CONFLICT: Area.EMOTION,
    Tag.POSTPONE: Area.EMOTION,
    Tag.PEER_CONFLICT: Area.PEER,
    Tag.STUDY_BURDEN: Area.STUDY,
}
