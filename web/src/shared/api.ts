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

export async function analyzeDiary(
  text: string,
  opts: { diaryId?: string; imageB64?: string; kidId?: string; mood?: string } = {},
): Promise<DiaryOut> {
  const res = await fetch("/api/diary/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, diary_id: opts.diaryId, image_b64: opts.imageB64, kid_id: opts.kidId, mood: opts.mood }),
  });
  if (!res.ok) throw new Error(`analyze failed: ${res.status}`);
  return res.json();
}

// 보호자 요약: 14일 태그 횟수와 신호 수준(0~2). 원문 없음.
export type GuardianSummary = {
  level: number;
  tags: { tag: string; count: number }[];
  last_day: string | null;
  wrote_today: boolean;
  today_mood: string | null; // 아이가 고른 기분 버튼 이름
  moods?: (string | null)[]; // 14일(오래된 날 → 오늘) 기분 버튼 이름
};

export async function guardianSummary(kidId: string): Promise<GuardianSummary> {
  const res = await fetch(`/api/guardian/${encodeURIComponent(kidId)}/summary`);
  if (!res.ok) throw new Error(`summary failed: ${res.status}`);
  return res.json();
}

// 공공데이터 기관 추천(자격 필터 → 적합도 순). 배점은 docs/scoring.md.
export type PlaceRec = {
  id: string;
  name: string;
  type: string;
  address: string;
  phone: string | null;
  lat: number;
  lng: number;
  distance_km: number;
  fit: number;
  need: number;
  access: number;
  avail: number;
  tags: string[]; // 이 기관이 맞는 아이 태그
  open_at_slot: boolean | null; // 반복 시간대에 운영? null=모름
  eligibility: "eligible" | "unknown";
  hours: string | null;
  capacity: number | null;
};

/** query: tags 반복 + lat·lng·grade·house_type·income (URLSearchParams 문자열). */
export async function guardianPlaces(kidId: string, query: string): Promise<PlaceRec[]> {
  const res = await fetch(`/api/guardian/${encodeURIComponent(kidId)}/places?${query}`);
  if (!res.ok) throw new Error(`places failed: ${res.status}`);
  return res.json();
}
