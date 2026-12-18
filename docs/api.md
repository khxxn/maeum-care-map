# API 형식

프론트 타입: `web/src/shared/api.ts` · 백엔드: `api/app/routers/`. 바꾸면 둘 다 고친다.

## POST /diary/analyze
요청 `{ "text": string, "image_b64"?: string, "diary_id"?: string }`
응답 `{ "risk": bool, "emergency_contacts": [{name, tel}], "empathy_reply": string, "tags": string[] }`
- 위험 발화면 LLM을 부르지 않고 즉시 긴급 연락처 반환
- LLM 실패 시 기본 공감 문구로 폴백

## POST /diary/talk
포근이 대화 한 턴. 요청 `{ "history": [{role: "child"|"pogeun", text}], "image_b64"?: string }` (그림은 768px 이하 PNG)
응답 `{ "risk": bool, "emergency_contacts": [{name, tel}], "message": string, "done": bool, "step": int }`
- 질문 4개(step 0~3) 뒤 `done: true`와 공감 답(step 4). 질문·공감 답은 LLM(mock 기본)이 만든다
- 아이 답에 위험어가 있거나 그림(Vision)에서 학대 의심이 나오면 `risk: true` + 긴급 연락처. 위험어 사전이 LLM보다 먼저라 LLM이 죽어도 동작
- 보호자 가해 의심 여부는 응답에 싣지 않는다(보호자에게 알리지 않음)
- 첫 턴에 그림이 오면 그림 분석(DrawingFeatures)으로 첫 질문을 고른다. 분석 실패 시 기본 질문
- live(Gemini) 실패나 진단 표현이 든 응답은 서버가 대본 질문으로 이어 간다. 그 밖의 서버 오류는 503 → 프론트가 기본 공감 문구를 보여 주고 다시 시도·먹구름 종이로 넘어가기를 둔다

## TODO
- GET /guardian/{household_id}/summary — 주간 요약, 신호 수준, 대화 첫마디 (원문 없음)
- GET /guardian/{household_id}/facilities — 자격 통과 기관 + 적합도 + 핀 색
