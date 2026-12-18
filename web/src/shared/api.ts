// API 형식의 단일 출처는 docs/api.md. 백엔드 Pydantic 모델과 맞춘다.
export type EmergencyContact = { name: string; tel: string };

export type DiaryOut = {
  risk: boolean;
  emergency_contacts: EmergencyContact[];
  empathy_reply: string;
  tags: string[]; // 아동 화면에는 표시하지 않는다
};

export type Turn = { role: "child" | "pogeun"; text: string };

export type TalkOut = {
  risk: boolean;
  emergency_contacts: EmergencyContact[];
  message: string; // 질문, 또는 마지막 공감 답
  done: boolean;
  step: number; // 지금까지 받은 아이 답 수 (0~4)
};

export async function talk(history: Turn[], imageB64?: string): Promise<TalkOut> {
  const res = await fetch("/api/diary/talk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ history, image_b64: imageB64 }),
  });
  if (!res.ok) throw new Error(`talk failed: ${res.status}`);
  return res.json();
}

export async function analyzeDiary(text: string, diaryId?: string): Promise<DiaryOut> {
  const res = await fetch("/api/diary/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, diary_id: diaryId }),
  });
  if (!res.ok) throw new Error(`analyze failed: ${res.status}`);
  return res.json();
}
