// 가상 가구·자녀(mock). 기관은 공공데이터(GET /guardian/{kid}/places). 실제 아동 데이터 아님. 아동 원문은 어디에도 없다 — 태그·횟수·기분 이름만.
export type Mood = "좋" | "걱" | "나" | "-";
export type Level = 1 | 2 | 3;

export type Kid = {
  id: string;
  name: string;
  grade: string;
  level: Level;
  today: { mood: Mood; time?: string }; // 오늘 쓴 기분과 시간대
  moods: Mood[]; // 오늘 포함 최근 14일(가상 값, 서버 기록이 있는 날은 덮음)
  tags: { name: string; count: number }[];
  summary: string;
  openers: string[];
  homeNote?: string;
};

export const MOOD_NAME: Record<Mood, string> = { 좋: "좋음", 걱: "걱정됨", 나: "나쁨", "-": "기록 없음" };

export const KIDS: Kid[] = [
  {
    id: "jimin",
    name: "지민",
    grade: "초등 2학년",
    level: 1,
    today: { mood: "좋", time: "오후 4시" },
    moods: ["좋", "좋", "-", "좋", "나", "좋", "좋", "걱", "좋", "좋", "-", "좋", "좋", "좋"],
    tags: [{ name: "학교와 공부", count: 1 }],
    summary: "이번 주 지민이는 대부분 '좋음'을 골랐어요. 학교와 공부 이야기가 한 번 있었어요.",
    openers: ["오늘 제일 재밌었던 일은 뭐야?", "요즘 학교에서 어려운 건 없어?", "이번 주말에 뭐 하고 싶어?"],
  },
  {
    id: "seojun",
    name: "서준",
    grade: "초등 4학년",
    level: 2,
    today: { mood: "-" },
    moods: ["좋", "좋", "걱", "-", "나", "걱", "좋", "걱", "나", "-", "걱", "좋", "걱", "-"],
    tags: [
      { name: "혼자 있는 시간", count: 4 },
      { name: "친구 관계", count: 2 },
      { name: "학교와 공부", count: 1 },
    ],
    summary: "이번 주 서준이는 방과 후에 혼자 있는 시간 이야기를 자주 골랐어요. '걱정됨' 기분도 세 번 있었어요.",
    openers: ["오늘 학교 끝나고 뭐 했어?", "혼자 있을 때 뭐 하면 재밌어?", "주말에 같이 하고 싶은 거 있어?"],
    homeNote: "'혼자 있는 시간' 이야기가 2주 동안 4번 나왔어요.",
  },
];

export const kidById = (id: string | undefined) => KIDS.find((k) => k.id === id);

// 서버 태그(docs/tags.md) → 보호자에게 보이는 말. 진단·낙인 표현 없이.
export const TAG_LABEL: Record<string, string> = {
  "#혼자있음": "혼자 있는 시간",
  "#혼자식사": "혼자 먹는 밥",
  "#가정갈등": "집에서 속상한 일",
  "#미루기반복": "자꾸 미루게 되는 일",
  "#또래갈등": "친구 관계",
  "#학업부담": "학교와 공부",
};

// 아이 앱 기분 버튼 → 보호자 기분 칸. "그냥 그래"는 나쁜 쪽으로 세지 않는다
const MOOD_FROM_CHILD: Record<string, Mood> = { 좋아: "좋", "그냥 그래": "좋", 슬퍼: "나", 화나: "나", 걱정돼: "걱" };

const BASE = new Map(KIDS.map((k) => [k.id, { level: k.level, tags: k.tags, homeNote: k.homeNote, today: k.today, moods: k.moods, summary: k.summary, openers: k.openers }]));

// 태그별 대화 첫마디(보호자용). 진단·낙인 표현 없이, 아이 원문 없이.
const OPENERS: Record<string, string[]> = {
  "혼자 있는 시간": ["오늘 학교 끝나고 뭐 했어?", "혼자 있을 때 뭐 하면 재밌어?", "같이 있었으면 하는 시간이 있어?"],
  "혼자 먹는 밥": ["오늘 저녁 뭐 먹고 싶어?", "같이 밥 먹고 싶은 날 있으면 말해 줄래?", "제일 좋아하는 반찬이 뭐야?"],
  "집에서 속상한 일": ["요즘 집에서 마음 쓰이는 일 있어?", "어른한테 바라는 거 하나만 말해 줄래?", "오늘 기분을 색깔로 말하면 뭐야?"],
  "자꾸 미루게 되는 일": ["요즘 하기 싫은 일이 있어?", "같이 조금씩 해 볼까?", "끝내고 나면 뭐 하고 싶어?"],
  "친구 관계": ["요즘 누구랑 제일 많이 놀아?", "친구랑 있었던 재밌는 일 있어?", "학교에서 속상했던 일은 없었어?"],
  "학교와 공부": ["요즘 학교에서 어려운 건 없어?", "제일 재밌는 수업이 뭐야?", "숙제 같이 해 볼까?"],
};

// 기관에 전화할 때 말할 상황 한 줄(아이 원문 없이)
export const CALL_LINE: Record<string, string> = {
  "#혼자있음": "방과 후에 혼자 있는 시간이 많아요.",
  "#혼자식사": "저녁을 혼자 먹는 날이 있어요.",
  "#가정갈등": "요즘 집에서 아이 마음이 쓰이는 일이 있어요.",
  "#미루기반복": "할 일을 자꾸 미루는 것 같아 걱정돼요.",
  "#또래갈등": "친구 관계로 속상해하는 것 같아요.",
  "#학업부담": "공부 때문에 힘들어하는 것 같아요.",
};

// 돌봄맵 안내는 신호 수준 2(14일 3회 이상)부터 (docs/scoring.md). shortcut: 영역이 아니라 태그별 횟수로 센다
export const MAP_MIN_COUNT = 3;

/** 보호자용 태그 이름 → 서버 태그(docs/tags.md). min 이상 나온 태그만. */
export const serverTags = (kid: Kid, min = 1) =>
  kid.tags.filter((t) => t.count >= min).flatMap((t) => Object.keys(TAG_LABEL).filter((k) => TAG_LABEL[k] === t.name));

/**
 * 아이 앱에서 쌓인 시연 기록(서버 요약)을 mock 자녀에 더한다. 여러 번 불러도 mock 값에서 다시 계산한다.
 * shortcut: mock과 실제 기록을 섞는다. 보호자 API가 다 생기면 KIDS를 서버 응답으로 바꾼다.
 */
export function applySummary(
  kidId: string,
  s: { level: number; tags: { tag: string; count: number }[]; wrote_today?: boolean; today_mood?: string | null; moods?: (string | null)[] },
) {
  const kid = kidById(kidId);
  const base = BASE.get(kidId);
  if (!kid || !base) return;
  const tags = base.tags.map((t) => ({ ...t }));
  for (const { tag, count } of s.tags) {
    const name = TAG_LABEL[tag] ?? tag;
    const hit = tags.find((t) => t.name === name);
    if (hit) hit.count += count;
    else tags.push({ name, count });
  }
  tags.sort((a, b) => b.count - a.count);
  kid.tags = tags;
  kid.level = Math.max(base.level, Math.min(s.level, 2)) as Level; // 수준 3(위험)은 이 경로로 오지 않는다
  kid.today = s.wrote_today ? { mood: MOOD_FROM_CHILD[s.today_mood ?? ""] ?? "-", time: "방금 전" } : base.today;
  // 14일 기분 줄: 서버 기록이 있는 날만 덮는다. shortcut: mock 줄과 같은 14칸으로 맞춤(날짜 정렬은 서버가 오늘 기준)
  kid.moods = base.moods.map((m, i) => MOOD_FROM_CHILD[s.moods?.[i] ?? ""] ?? m);
  // 홈 배너 문구도 합친 횟수로 다시 쓴다(상세 화면 숫자와 맞게)
  kid.homeNote = kid.level >= 2 ? `'${tags[0].name}' 이야기가 2주 동안 ${tags[0].count}번 나왔어요.` : base.homeNote;
  const live = s.tags.length > 0 || (s.moods ?? []).some(Boolean);
  if (!live || !tags.length) {
    kid.summary = base.summary;
    kid.openers = base.openers;
    return;
  }
  const worried = kid.moods.filter((m) => m === "걱" || m === "나").length;
  kid.summary = `최근 2주 동안 ${kid.name}이는 '${tags[0].name}' 이야기가 ${tags[0].count}번 나왔어요.` + (worried ? ` '걱정됨'·'나쁨' 기분은 ${worried}번 골랐어요.` : "");
  kid.openers = OPENERS[tags[0].name] ?? base.openers;
}
