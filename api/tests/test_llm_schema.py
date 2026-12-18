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


def test_ai_실패하면_원문_근거로만_태그():
    from unittest.mock import patch

    from app.domain.tags import Tag, keyword_tags
    from app.llm import client

    text = "아무도 없었어. 저녁까지 혼자 있었어\n저녁은 혼자 라면 먹었어"
    assert keyword_tags(text) == [Tag.ALONE, Tag.EAT_ALONE]
    assert keyword_tags("친구랑 그네를 탔어") == []
    with (
        patch.object(client, "_live", side_effect=RuntimeError("down")),
        patch.object(client.settings, "llm_mode", "live"),
    ):
        out = client.analyze(text)
    assert out.tags == [Tag.ALONE, Tag.EAT_ALONE]
    assert out.empathy_reply == client.FALLBACK_REPLY
