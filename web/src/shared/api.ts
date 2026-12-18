// API 형식의 단일 출처는 docs/api.md. 백엔드 Pydantic 모델과 맞춘다.
export type EmergencyContact = { name: string; tel: string };

export type DiaryOut = {
  risk: boolean;
  emergency_contacts: EmergencyContact[];
  empathy_reply: string;
  tags: string[]; // 아동 화면에는 표시하지 않는다
};

export async function analyzeDiary(text: string, diaryId?: string): Promise<DiaryOut> {
  const res = await fetch("/api/diary/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, diary_id: diaryId }),
  });
  if (!res.ok) throw new Error(`analyze failed: ${res.status}`);
  return res.json();
}
