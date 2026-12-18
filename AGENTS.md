# AGENTS.md — 마음일기 AI 돌봄맵 (MEN해라)

AI 코딩 에이전트가 이 레포에서 일할 때 지키는 규칙. 짧게 유지할 것(150줄 이하).
Claude Code를 쓰면 `CLAUDE.md`에는 `@AGENTS.md` 한 줄만 둔다.

## 프로젝트 한 줄
아동 그림일기 → 상황 태그·위험 발화 → 14일 누적 신호 수준(0~3) → 공식 자격 필터 → 기관 적합도(%) → 보호자 돌봄맵.
해커톤 MVP: 2026-12-18 저녁 ~ 12-19 점심. 시연 시나리오 3종이 끊김 없이 도는 것이 최우선.

## 구조
- `web/` React + Vite + TypeScript (PWA). 아동 `web/src/child/`, 보호자 `web/src/guardian/`, 공용 타입·API `web/src/shared/`
- `api/` FastAPI. 도메인 로직은 `api/app/domain/`에 순수 함수로만
  - `risk.py` 위험어 사전 검사 · `signal.py` 신호 수준 · `eligibility.py` 자격 필터 · `fit_score.py` 적합도
- `api/app/llm/` LLM 호출은 여기 한 곳에서만. 외부 LLM API(Vision 포함)를 어댑터로 감싸고 `LLM_MODE=mock|live` 지원
  - 개발·테스트는 기본 `mock`(data/seed의 저장 응답 사용). `live`는 시연·평가 때만
- `data/seed/` 가상 가구·가상 일기·위험 문장 시험셋 · `data/raw/` 공공데이터 원본(CSV)
- `docs/` 스펙의 단일 출처: `tags.md`(태그 정의), `api.md`(API 형식), `scoring.md`(배점표), `decisions.md`(결정 기록)
- `scripts/` `check.py`(전체 검사), `eval.py`(골든셋 평가)

## 명령어
- 처음 한 번: `make setup` (uv sync + pnpm install)
- 전체 검사: `make check` (= `uv run --no-project python scripts/check.py`: ruff + pytest + tsc + eslint + vitest). **작업 완료 전 반드시 통과**
- 백엔드만: `cd api && uv run pytest -q` · 프론트만: `cd web && pnpm test --run && pnpm typecheck`
- 평가: `make eval` (태그 정확도, 위험 발화 재현율 출력. 골든셋은 `data/seed/*.jsonl`)
- 실행: `make dev` (api :8000, web :5173, web은 `/api`로 프록시)

## 작업 방식
1. 작업 하나만 한다(작업 하나 = 브랜치 하나). 요청받은 범위 밖의 파일·기능은 건드리지 않는다.
2. 큰 작업은 먼저 계획(수정할 파일 목록 + 테스트 방법)을 5줄 이내로 쓰고 진행한다.
3. 도메인 로직은 테스트부터. 배점·기준은 `docs/scoring.md` 값 그대로 쓰고 임의로 바꾸지 않는다.
4. 같은 에러로 3번 실패하면 멈추고, 시도한 것과 원인 추정을 보고한다.
5. 새 의존성 추가 전 이유를 말한다. 전체 리팩터링·포맷 일괄 변경 금지.
6. 출력은 짧게: 바꾼 파일, 검사 결과, 남은 일만.

## 도메인 규칙 (어기면 안 됨)
- 진단·낙인 표현 금지: "우울증", "ADHD", "학대 피해", "장애" 등 진단명을 UI·AI 응답에 쓰지 않는다. "신호 영역"으로만 표현.
- 아동 화면에는 점수·기관 추천을 절대 표시하지 않는다.
- 보호자 화면에는 아동 원문(그림·글·대화)을 보여 주지 않는다. 태그·횟수·시간대만.
- 위험 발화는 **규칙 기반 사전으로 먼저** 검사하고, AI 모델이 죽어도 1388·112·109 안내가 떠야 한다.
- 보호자 가해 의심 시 보호자에게 알리지 않는다(기관 담당자 경로).
- LLM 출력은 정해진 JSON 스키마만. 태그는 `docs/tags.md` 목록에서만, 근거 표현이 원문에 없으면 버린다.
- 실제 아동 데이터 사용 금지. 가상 데이터만 레포·AI 도구·외부 LLM API에 넣는다.
- 자체 GPU 서버·오픈소스 모델 운영은 이후 사업 단계. MVP는 외부 LLM API로 분석한다.
- 모델·API 실패 시 미리 쓴 기본 공감 문구와 저장된 공공데이터로 폴백.

## Git 규칙
- 기본 브랜치 `develop`. `main`은 제출·시연용, develop에서만 머지.
- GitHub 이슈는 만들지 않는다. 작업 하나마다 develop에서 브랜치를 딴다(에이전트가 만들어도 됨): `feat/짧은-이름`, `fix/짧은-이름` (예: `feat/crumple-paper`)
- 커밋·PR 제목: `타입: 내용` — 타입은 feat, fix, refactor, test, docs, chore, style
  - 예: `feat: 구겨 버리기 애니메이션`
- PR은 `develop`으로, 본문에 변경 요약 3줄, `make check` 통과 후 squash merge.
- **에이전트가 하는 git 작업은 브랜치 생성(`git switch -c feat/짧은-이름`, develop 기준)까지다.** git commit·push·merge·rebase·reset·브랜치 삭제·PR 생성은 절대 하지 않고 사람이 직접 한다. (`git status`·`git diff`·`git log` 읽기는 허용)
- 작업이 끝나면 제안 커밋 메시지(`타입: 내용`)와 바꾼 파일 목록만 알려 준다.
