# API 형식

프론트 타입: `web/src/shared/api.ts` · 백엔드: `api/app/routers/`. 바꾸면 둘 다 고친다.

## POST /diary/analyze
요청 `{ "text": string, "image_b64"?: string, "diary_id"?: string }`
응답 `{ "risk": bool, "emergency_contacts": [{name, tel}], "empathy_reply": string, "tags": string[] }`
- 위험 발화면 LLM을 부르지 않고 즉시 긴급 연락처 반환
- LLM 실패 시 기본 공감 문구로 폴백

## TODO
- GET /guardian/{household_id}/summary — 주간 요약, 신호 수준, 대화 첫마디 (원문 없음)
- GET /guardian/{household_id}/facilities — 자격 통과 기관 + 적합도 + 핀 색
