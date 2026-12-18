// 가상 가구·자녀·기관(mock). 실제 아동 데이터 아님. 아동 원문은 어디에도 없다 — 태그·횟수·기분 이름만.
export type Mood = "좋" | "걱" | "나" | "-";
export type Level = 1 | 2 | 3;

export type Kid = {
  id: string;
  name: string;
  grade: string;
  level: Level;
  today: { mood: Mood; time?: string }; // 오늘 쓴 기분과 시간대
  moods: Mood[]; // 최근 14일(12.5~12.18)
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

export type Place = {
  id: string;
  name: string;
  kind: string;
  dist: string;
  fit: number; // 적합도 %, docs/scoring.md 기준
  tags: string[];
  need: number; // 필요 일치도 /60
  access: number; // 접근성 /25
  avail: number; // 이용 가능성 /15
  needNote: string;
  accessNote: string;
  availNote: string;
  address: string;
  tel: string;
  capacity: string;
  hours: string;
  pin: { x: number; y: number }; // 지도 위 위치(%)
};

export const PLACES: Place[] = [
  {
    id: "pildong",
    name: "필동 꿈나무 지역아동센터",
    kind: "지역아동센터",
    dist: "450m",
    fit: 90,
    tags: ["혼자 있는 시간", "남은 자리 3명", "운영시간 확인"],
    need: 50,
    access: 25,
    avail: 15,
    needNote: "'혼자 있는 시간' 신호 영역과 맞아요 (40) · 운영시간은 확인이 필요해요 (10)",
    accessNote: "필동 중심에서 1km 안이에요",
    availNote: "정원 29명 중 26명이 다녀요 (남은 자리 3명)",
    address: "서울 중구 필동로 00 (가상 예시)",
    tel: "02-000-0000",
    capacity: "정원 29명 · 현원 26명",
    hours: "공공데이터에 없어요. 전화로 확인해 주세요.",
    pin: { x: 40, y: 22 },
  },
  {
    id: "namsan",
    name: "남산 해솔 지역아동센터",
    kind: "지역아동센터",
    dist: "1.4km",
    fit: 80,
    tags: ["혼자 있는 시간", "남은 자리 1명", "운영시간 확인"],
    need: 50,
    access: 15,
    avail: 15,
    needNote: "'혼자 있는 시간' 신호 영역과 맞아요 (40) · 운영시간은 확인이 필요해요 (10)",
    accessNote: "필동 중심에서 2km 안이에요",
    availNote: "정원 30명 중 29명이 다녀요 (남은 자리 1명)",
    address: "서울 중구 남산로 00 (가상 예시)",
    tel: "02-000-0001",
    capacity: "정원 30명 · 현원 29명",
    hours: "공공데이터에 없어요. 전화로 확인해 주세요.",
    pin: { x: 74, y: 53 },
  },
  {
    id: "chungmu",
    name: "충무 새싹 지역아동센터",
    kind: "지역아동센터",
    dist: "1.9km",
    fit: 60,
    tags: ["운영시간 확인"],
    need: 40,
    access: 15,
    avail: 5,
    needNote: "'혼자 있는 시간' 신호 영역과 맞아요 (40)",
    accessNote: "필동 중심에서 2km 안이에요",
    availNote: "잔여 정원 정보가 없어요",
    address: "서울 중구 퇴계로 00 (가상 예시)",
    tel: "02-000-0002",
    capacity: "정보 없음",
    hours: "공공데이터에 없어요. 전화로 확인해 주세요.",
    pin: { x: 8, y: 67 },
  },
];

export const placeById = (id: string | undefined) => PLACES.find((p) => p.id === id);
