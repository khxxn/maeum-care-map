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
1. GitHub에 이슈 생성 (제목 `feat: 위험 발화 안내`)
2. `claude` 실행 → `/issue 12`
3. 끝나면 `/pr` → develop 대상 PR → squash merge
4. `/clear` 하고 다음 이슈

규칙은 [AGENTS.md](AGENTS.md), 스펙은 [docs/](docs/).
