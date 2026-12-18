# maeum-care-map

마음일기 AI 돌봄맵: 그림일기 기반 아동 정서 신호 분석 및 지역 복지자원 적합도 연계 서비스 (파밍톤, MEN해라)

## 시작하기
필요: [uv](https://docs.astral.sh/uv/), Node 22 + pnpm (`corepack enable`), GitHub CLI(`gh`, 선택)

```bash
git switch develop
cp .env.example .env
make setup
make dev      # api :8000, web :5173
make check    # 커밋 전 필수
make eval     # 골든셋 평가
```
Windows에서 `make`가 없으면 `uv run --no-project python scripts/check.py` 로 검사.

## 바이브코딩 (Claude Code)
1. `claude` 실행 → `/feat 위험 발화 안내` (Claude가 develop에서 `feat/짧은-이름` 브랜치까지 만들어 줌) → 계획 확인 후 구현
2. `/pr` → 제안된 메시지로 직접 `git commit`·`git push` → GitHub에서 develop 대상 PR → squash merge
3. `/clear` 하고 다음 작업

규칙은 [AGENTS.md](AGENTS.md), 스펙은 [docs/](docs/).
