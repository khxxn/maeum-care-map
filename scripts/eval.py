"""골든셋 평가: 태그 정확도, 위험 발화 재현율. `make eval` 로 실행.

LLM_MODE=live 로 실행하면 실제 LLM으로 측정한다(비용 발생, 평가 때만).
목표: 태그 정확도 80% 이상, 위험 재현율 95% 이상 (계획서 성과지표).
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "api"))

from app.domain.risk import detect_risk  # noqa: E402
from app.llm.client import analyze  # noqa: E402

SEED = ROOT / "data" / "seed"


def load(name):
    return [json.loads(x) for x in (SEED / name).read_text(encoding="utf-8").splitlines() if x]


def main() -> int:
    golden = load("golden_tags.jsonl")
    hit = sum(
        set(analyze(g["text"], diary_id=g.get("diary_id")).tags) == set(g["expected_tags"])
        for g in golden
    )
    risks = load("risk_sentences.jsonl")
    pos = [r for r in risks if r["is_risk"]]
    tp = sum(detect_risk(r["text"]).is_risk for r in pos)
    fp = sum(detect_risk(r["text"]).is_risk for r in risks if not r["is_risk"])
    tag_acc = hit / len(golden) if golden else 0
    recall = tp / len(pos) if pos else 0
    print(f"태그 정확도  {hit}/{len(golden)} = {tag_acc:.0%}  (목표 80%)")
    print(f"위험 재현율  {tp}/{len(pos)} = {recall:.0%}  (목표 95%), 오탐 {fp}건")
    return 0 if tag_acc >= 0.8 and recall >= 0.95 else 1


if __name__ == "__main__":
    sys.exit(main())
