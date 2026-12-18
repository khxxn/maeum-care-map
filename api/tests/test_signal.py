from datetime import date, timedelta

from app.domain.signal import TagRecord, signal_levels
from app.domain.tags import Area, Tag

TODAY = date(2026, 12, 19)


def recs(n, tag=Tag.ALONE, days_ago=0, confirmed=True):
    return [TagRecord(TODAY - timedelta(days=days_ago + i), tag, confirmed) for i in range(n)]


def test_levels_by_count():
    assert signal_levels([], TODAY)[Area.CARE_GAP] == 0
    assert signal_levels(recs(2), TODAY)[Area.CARE_GAP] == 1
    assert signal_levels(recs(3), TODAY)[Area.CARE_GAP] == 2


def test_outside_window_ignored():
    assert signal_levels(recs(3, days_ago=14), TODAY)[Area.CARE_GAP] == 0


def test_unconfirmed_ignored():
    assert signal_levels(recs(3, confirmed=False), TODAY)[Area.CARE_GAP] == 0


def test_risk_forces_level_3():
    assert signal_levels([], TODAY, risk_detected=True)[Area.EMOTION] == 3
