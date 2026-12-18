import type { EmergencyContact } from "./api";

// 서버·네트워크가 죽어도 아동 화면에서 바로 보여 줄 기본 긴급 연락처
export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  { name: "청소년상담 1388", tel: "1388" },
  { name: "아동학대 신고 112", tel: "112" },
  { name: "자살예방상담 109", tel: "109" },
];

export const FIT_PIN = (score: number): "red" | "orange" | "yellow" | null =>
  score >= 90 ? "red" : score >= 70 ? "orange" : score >= 50 ? "yellow" : null;
