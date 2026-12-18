# 마음일기 AI 돌봄맵 🌥️

> 아이는 그림일기를 쓰고, 보호자는 **원문 없이** 신호만 보고, 동네의 맞는 기관을 찾는다.
> 파밍톤 해커톤 · 팀 **MEN해라**

```
아이 그림일기·대화 ─▶ 상황 태그·위험 발화 검사 ─▶ 14일 누적 신호 수준(0~3)
        ─▶ 공식 자격 필터 ─▶ 기관 적합도(%) ─▶ 보호자 돌봄맵
```

| 아이 앱 (`/`) | 보호자 앱 (`/guardian`) |
|---|---|
| 3D 책장에서 오늘 한 장 쓰기 | 자녀별 신호 수준(관찰 · 조치 필요) |
| 기분 고르기 → 그림 그리기 → 포근이와 대화 | 2주 태그 횟수 · 14일 기분 줄 · 대화 시작 문장 |
| 그린 그림을 문질러·**흔들어** 구기고 휴지통에 던지기 | 서울 아동·청소년 복지시설 1,017곳 지도 |
| 위험한 말이면 1388 · 112 · 109 안내 | 태그 맞춤 기관 추천과 적합도 점수(%) |

## 지키는 원칙
- **진단하지 않아요.** "우울증" 같은 진단명 대신 "신호 영역"이라고만 말해요.
- **아이 화면엔 점수·기관 추천이 없어요.** 보호자 화면엔 아이 원문(그림·글·대화)이 없어요. 태그·횟수·시간대만 보여요.
- **위험 발화는 규칙 사전이 먼저** 검사해요. AI가 꺼져 있어도 긴급 연락처 안내가 떠요.
- 보호자 가해가 의심되면 보호자에게 알리지 않아요(기관 담당자 경로).
- 모든 아동 데이터는 **가상**이에요.

자세한 규칙은 [AGENTS.md](AGENTS.md), 스펙은 [docs/](docs/)(태그 · API · 배점 · 결정 기록)에 있어요.

---

## 빠르게 실행하기

필요한 것: [uv](https://docs.astral.sh/uv/), Node 22 + pnpm(`corepack enable`)

```bash
git switch develop
cp .env.example .env
make setup        # uv sync + pnpm install (처음 한 번)
make dev          # api :8000, web :5173
```
브라우저에서 http://localhost:5173 (아이) · http://localhost:5173/guardian (보호자)

`make`가 없는 Windows에서는 두 터미널로 실행해요.
```powershell
# 터미널 1
cd api; uv run uvicorn app.main:app --reload --port 8000
# 터미널 2
cd web; pnpm dev
```

### 시연 계정
| 누구 | 입력 | 비고 |
|---|---|---|
| 아이 · 지민 | 로그인 코드 `MAEUM-0001` | 시연 주인공(관찰 → 조치 필요) |
| 아이 · 서준 | 로그인 코드 `MAEUM-0002` | 처음부터 조치 필요인 예시 자녀 |
| 보호자 | 아무 이메일 · 비밀번호 | 가상 로그인 |

---

## 오프라인(인터넷 없이) 실행
시연장 와이파이가 불안할 때 쓰는 방법이에요. AI 없이도 끝까지 동작해요.

```bash
# .env
LLM_MODE=mock
```
그다음은 똑같이 `make dev`로 실행해요.

| 기능 | 오프라인에서 |
|---|---|
| 포근이 대화 | ✅ 정해진 대본 질문으로 진행 |
| 상황 태그 | ✅ 규칙 기반 키워드로 태그(`혼자 있었어` → `#혼자있음`) |
| 위험 발화 안내 | ✅ 규칙 사전이라 항상 동작 |
| 신호 수준 · 적합도 · 추천 | ✅ 서버 계산 + 저장된 공공데이터(`data/raw`) |
| 지도 배경 타일 | ⚠️ 회색으로 보여요(핀 · 목록 · 상세는 정상) |
| 손글씨 글꼴 | ⚠️ 기본 글꼴로 바뀌어요 |
| 음성 입력(마이크) | ⚠️ 브라우저 음성 인식이 인터넷을 써서 안 될 수 있어요. 키보드 입력은 돼요 |

`LLM_MODE=live`이면 Gemini(`.env`의 `LLM_API_KEY`)로 대화하고 태그를 붙여요. API가 실패하면 자동으로 위 오프라인 방식으로 넘어가요.

## 태블릿에서 실행 (배포 없이, 같은 와이파이)
흔들어서 구기기와 마이크는 **HTTPS에서만** 동작해서 태블릿용 명령을 따로 둬요.

```bash
# 처음 한 번: 개발용 인증서 만들기 (Git Bash, 30일 유효)
cd web && mkdir -p .cert && MSYS_NO_PATHCONV=1 openssl req -x509 -newkey rsa:2048 -nodes -days 30 \
  -subj "/CN=maeum-dev" -keyout .cert/key.pem -out .cert/cert.pem

# 실행: api는 위처럼 따로 켜고, web만 이렇게
cd web && pnpm dev:tablet
```
1. 터미널에 뜬 `Network: https://192.168.x.x:5173` 주소를 태블릿 브라우저로 열어요.
2. "안전하지 않음" 경고가 나오면 **고급 → 계속**을 눌러요(직접 만든 인증서라서 나와요).
3. iPad는 종이를 처음 만질 때 나오는 동작 센서 허락 창에서 **허용**을 눌러요.

PowerShell에서 인증서를 만들 때(Git에 들어 있는 openssl 사용):
```powershell
cd web; mkdir .cert -Force
& "C:\Program Files\Git\usr\bin\openssl.exe" req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=maeum-dev" -keyout .cert/key.pem -out .cert/cert.pem
```

> `make dev` / `pnpm dev`는 http로 열려서 태블릿에서는 흔들기가 안 돼요.
> `pnpm dev:tablet`으로 켜면 PC에서도 **https://localhost:5173** 로 열어요(http 주소는 안 열려요). 처음 한 번 경고에서 "계속"을 눌러요.

---

## 시연 준비 체크리스트
```bash
make demo-seed    # 지민이 기록 초기화 + 지난 기록 2개(혼자 있는 시간)
```
1. `make demo-seed`를 실행해요. 지민이가 **관찰(혼자 있는 시간 2번)** 상태가 돼요.
2. 아이 앱에 `MAEUM-0001`로 로그인 → 기분 "슬퍼" → 그림 → 대화에서 *"학교 끝나고 혼자 있었어. 혼자 라면 먹었어."*
3. 그린 그림을 문지르거나 흔들어 구기고 휴지통에 던져요.
4. 보호자 탭을 새로고침하면 지민이가 **조치 필요(혼자 있는 시간 3번)**로 바뀌어요.
5. **추천 기관 보기**를 누르면 동네 지역아동센터 · 키움센터가 적합도 순으로 나와요.

### 위험 발화 시연 (1분, 본 시연 뒤에)
1. 아이 앱에 `MAEUM-0002`(서준)로 로그인해요(지민이 흐름과 섞이지 않게).
2. 기분 "걱정돼" → 그림은 아무거나(예: 집 위 먹구름).
3. 포근이 첫 질문에 *"아빠가 때렸어"*라고 대답해요.
4. 보내는 즉시 **"지금 마음이 많이 힘들어 보여"** 화면과 1388 · 112 · 109 연락처가 떠요.
   - AI보다 먼저 규칙 사전(`data/seed/risk_terms.json`)이 잡아요. 오프라인에서도 똑같아요.
   - 보호자 가해 의심이라 **기록을 남기지 않고 보호자 앱에도 알리지 않아요.** 보호자 탭이 그대로인 걸 보여 줘도 좋아요.
   - 다른 예: "엄마한테 맞았어", "집에 가둬", "멍이 들었어"

리허설 후에는 다시 `make demo-seed`를 실행해요. 기록은 `data/demo_records.jsonl`(git 제외)에 태그 · 시간대 · 날짜 · 기분만 저장돼요.

---

## 구조
```
web/      React + Vite + TS (PWA)
  src/child/      아이 앱 (3D 책장 three.js, 그리기, 대화, 구기기)
  src/guardian/   보호자 앱 (요약, Leaflet 지도, 기관 상세)
  src/shared/     공용 타입 · API
api/      FastAPI
  app/domain/     순수 함수: risk · signal · eligibility · fit_score · places · tags
  app/llm/        LLM 호출은 여기 한 곳 (mock | live)
data/
  seed/           가상 일기 · 위험 문장 시험셋 · mock 응답
  raw/            서울 아동·청소년 복지시설 GeoJSON
docs/     스펙의 단일 출처 (tags · api · scoring · decisions)
scripts/  check.py(전체 검사) · eval.py(골든셋 평가) · seed_demo.py
```

## 개발
```bash
make check    # ruff + pytest + tsc + eslint + vitest — 커밋 전 필수
make eval     # 태그 정확도 · 위험 발화 재현율
```
Windows에서 `make`가 없으면 `uv run --no-project python scripts/check.py`로 검사해요.

**Claude Code로 작업할 때**
1. `claude` → `/feat 작업이름` (develop에서 `feat/짧은-이름` 브랜치 생성) → 계획 확인 후 구현
2. `/pr` → 제안된 메시지로 직접 `git commit` · `git push` → develop 대상 PR → squash merge
3. `/clear` 하고 다음 작업

## 데이터 출처
각 시설의 출처 주소는 GeoJSON의 `source_url`에 그대로 남겨 두었어요.
- 우리동네키움센터 · 지역아동센터: [서울 열린데이터광장](https://data.seoul.go.kr)
- 아동급식 신청처(동주민센터): [서울시 복지 안내](https://news.seoul.go.kr/welfare/archives/101447)
- 청소년상담복지센터 · 꿈드림: [공공데이터포털](https://www.data.go.kr), [청소년1318](https://www.teen1318.or.kr)
- 지도: © [OpenStreetMap](https://www.openstreetmap.org/copyright) 기여자
- 아동 · 가구 · 일기 데이터는 모두 가상이에요.
