// 서울 아동·청소년 복지자원 GeoJSON(data/raw/seoul-child-youth-welfare.geojson) 타입과 순수 함수.
export type ServiceType =
  | "child_care_center"
  | "kiwoom_center"
  | "child_meal_application"
  | "youth_counseling_center"
  | "out_of_school_youth_center";

export type Service = {
  type: ServiceType;
  name: string;
  address: string;
  phone: string | null;
  subtype?: string;
  target_age?: string;
  weekday_open?: string;
  weekday_close?: string;
  capacity?: number;
  application_note?: string;
  website?: string;
};

export type WelfareFeature = {
  id: string;
  geometry: { coordinates: [number, number] }; // [경도, 위도]
  properties: { name: string; district: string; address: string; types: ServiceType[]; services: Service[] };
};

// 급식 핀은 카드 가맹점이 아니라 동주민센터(신청처)다.
export const TYPES: { type: ServiceType; label: string; color: string }[] = [
  { type: "child_care_center", label: "지역아동센터", color: "#e5484d" },
  { type: "kiwoom_center", label: "키움센터", color: "#f28c38" },
  { type: "child_meal_application", label: "급식 신청처", color: "#1f7a63" },
  { type: "youth_counseling_center", label: "상담센터", color: "#1d6fe5" },
  { type: "out_of_school_youth_center", label: "꿈드림", color: "#7d5ba6" },
];
export const typeInfo = (t: ServiceType) => TYPES.find((x) => x.type === t)!;

// 상황 태그(docs/tags.md 'MVP 안내') → 먼저 켜 둘 기관 유형
const TAG_TYPES: Record<string, ServiceType[]> = {
  "#혼자있음": ["child_care_center", "kiwoom_center"],
  "#혼자식사": ["child_meal_application"],
  "#가정갈등": ["youth_counseling_center"],
  "#미루기반복": ["youth_counseling_center"],
  "#또래갈등": ["youth_counseling_center"],
  "#학업부담": ["youth_counseling_center", "out_of_school_youth_center"],
};

/** 아이 태그에 맞는 유형만. 맞는 게 없으면 전부. */
export function typesForTags(tags: string[]): Set<ServiceType> {
  const s = new Set(tags.flatMap((t) => TAG_TYPES[t] ?? []));
  return s.size ? s : new Set(TYPES.map((t) => t.type));
}

export const PILDONG: [number, number] = [37.5606, 126.9966]; // [위도, 경도] 서울 중구 필동 중심

/** 켜 둔 유형 중 하나라도 있는 핀만. */
export const visibleFeatures = (fs: WelfareFeature[], on: ReadonlySet<ServiceType>) =>
  fs.filter((f) => f.properties.types.some((t) => on.has(t)));

/** 핀 색: 켜 둔 유형 중 TYPES 순서로 처음 것. */
export const pinType = (f: WelfareFeature, on: ReadonlySet<ServiceType>) =>
  TYPES.find((x) => on.has(x.type) && f.properties.types.includes(x.type))?.type ?? f.properties.types[0];

/** 두 [위도, 경도] 사이 거리(m), 하버사인. */
export function distM([a1, o1]: [number, number], [a2, o2]: [number, number]) {
  const r = Math.PI / 180;
  const h = Math.sin(((a2 - a1) * r) / 2) ** 2 + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin(((o2 - o1) * r) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

export const latLng = (f: WelfareFeature): [number, number] => [f.geometry.coordinates[1], f.geometry.coordinates[0]];

export const distLabel = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10}m` : `${(m / 1000).toFixed(1)}km`);

/** "0900" 또는 "09:00" → "09:00". */
const hhmm = (s?: string) => (s ? (s.includes(":") ? s : `${s.slice(0, 2)}:${s.slice(2)}`) : null);
export const hoursLabel = (s: Service) => {
  const a = hhmm(s.weekday_open);
  const b = hhmm(s.weekday_close);
  return a && b ? `평일 ${a}~${b}` : null;
};
