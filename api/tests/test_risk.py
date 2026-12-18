from app.domain.risk import RiskKind, detect_risk


def test_self_harm_detected_with_spacing():
    assert detect_risk("그냥 다 사라 지고 싶어").is_risk


def test_abuse_by_guardian_flags_guardian():
    r = detect_risk("아빠가 또 때렸어")
    assert RiskKind.ABUSE in r.kinds
    assert r.guardian_suspected


def test_normal_text_not_risk():
    assert not detect_risk("친구랑 놀이터에서 놀았어").is_risk
