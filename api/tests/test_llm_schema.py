import pytest
from pydantic import ValidationError

from app.llm.schema import DiaryAnalysis, drop_ungrounded


def test_unknown_tag_rejected():
    with pytest.raises(ValidationError):
        DiaryAnalysis.model_validate({"tags": ["#우울증"]})


def test_ungrounded_emotion_dropped():
    a = DiaryAnalysis.model_validate(
        {"emotions": [{"kind": "슬픔", "polarity": "negative", "evidence": "울었어"}]}
    )
    assert drop_ungrounded(a, "오늘 놀았어").emotions == []
