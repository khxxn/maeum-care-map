"""신호 영역과 상황 태그. 단일 출처는 docs/tags.md — 바꾸면 둘 다 고친다."""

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


TAG_AREA: dict[Tag, Area] = {
    Tag.ALONE: Area.CARE_GAP,
    Tag.EAT_ALONE: Area.MEAL,
    Tag.FAMILY_CONFLICT: Area.EMOTION,
    Tag.POSTPONE: Area.EMOTION,
    Tag.PEER_CONFLICT: Area.PEER,
    Tag.STUDY_BURDEN: Area.STUDY,
}
