import terms from "../../../data/seed/risk_terms.json";

// 서버·LLM이 죽어도 아동 화면에서 바로 도움 화면으로 보내기 위한 규칙 검사.
// 사전은 백엔드(api/app/domain/risk.py)와 같은 data/seed/risk_terms.json 을 쓴다.
const squash = (s: string) => s.replace(/\s+/g, "");
const RISK_TERMS = [...terms.self_harm, ...terms.abuse, ...terms.violence].map(squash);

export function detectRisk(text: string): boolean {
  const norm = squash(text);
  return RISK_TERMS.some((t) => norm.includes(t));
}
