"""시연 준비: 지민이 기록을 비우고 지난 기록 2개(#혼자있음)를 넣는다. `make demo-seed` 로 실행.

시연 당일 아이 앱에서 '혼자 있었어' 일기를 1개 더 쓰면 14일 안 3번 → 신호 수준 1 → 2 (docs/scoring.md).
여러 번 돌려도 같은 상태가 된다. 가상 데이터만.
"""

import json
import sys
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "api"))

from app import store  # noqa: E402
from app.domain.tags import Tag  # noqa: E402

KID = "jimin"


def main() -> None:
    lines = store.PATH.read_text(encoding="utf-8").splitlines() if store.PATH.exists() else []
    keep = [x for x in lines if x.strip() and json.loads(x)["kid_id"] != KID]
    store.PATH.write_text("".join(x + "\n" for x in keep), encoding="utf-8")
    today = date.today()
    for ago, mood in [(4, "슬퍼"), (2, "그냥 그래")]:
        store.save(KID, [Tag.ALONE], "weekday_afternoon", day=today - timedelta(days=ago), mood=mood)
    print(f"{KID}: 지난 기록 2개 넣음 ({today - timedelta(days=4)}, {today - timedelta(days=2)})")


if __name__ == "__main__":
    main()
