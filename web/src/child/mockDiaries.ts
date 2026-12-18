// 가상 일기책 목록(mock). 책 위치(rect)는 책장 렌더 이미지(1440×900) 위 좌표다.
export type Book = {
  id: string;
  month: number;
  pages: number;
  rect: { x: number; y: number; w: number; h: number };
};

const TOP = { y: 256, h: 236 };
const BOTTOM = { y: 579, h: 243 };
const XS = [
  [335, 84, TOP], [422, 68, TOP], [491, 69, TOP], [561, 76, TOP], [640, 80, TOP], [723, 83, TOP],
  [335, 68, BOTTOM], [404, 70, BOTTOM], [475, 75, BOTTOM], [551, 76, BOTTOM], [630, 79, BOTTOM], [712, 84, BOTTOM],
] as const;

const PAGES = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 5];

export const BOOKS: Book[] = XS.map(([x, w, row], i) => ({
  id: String(i + 1),
  month: i + 1,
  pages: PAGES[i],
  rect: { x, w, ...row },
}));

export const bookById = (id: string | undefined) => BOOKS.find((b) => b.id === id);

export const totalPages = () => BOOKS.reduce((n, b) => n + b.pages, 0);

// ---- 일기책 안쪽(K-03·K-22) 가상 페이지. 날짜·기분 이름·그림·한 줄만 있다. 점수·분석 결과는 두지 않는다.
export type Art = "cat" | "ball" | "sun" | "scribble" | "house" | "drawing";
export type Stamp = "kept" | "thrown";
export type Entry = {
  date: string; // 예: 12월 15일 화요일
  mood: string;
  art: Art;
  drawing?: string; // 오늘 쓴 장의 PNG(메모리)
  caption: string;
  stamp?: Stamp;
  chip?: string;
  tint?: boolean;
};

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
export const dateLabel = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEK[d.getDay()]}요일`;

const DEC: Omit<Entry, "date">[] = [
  { mood: "속상해", art: "cat", caption: "친구랑 다퉈서 속상했어", stamp: "kept" },
  { mood: "심심해", art: "ball", caption: "심심함 먹구름, 털어냄", stamp: "thrown" },
  { mood: "좋아", art: "sun", caption: "친구랑 그네를 탔어" },
  { mood: "심심해", art: "scribble", caption: "받아쓰기를 틀려서 시험지를 들고 집에 가는 그림", chip: "미뤄 둔 종이", tint: true },
  { mood: "걱정돼", art: "house", caption: "오늘의 그림" },
];
const OTHER: Omit<Entry, "date">[] = [
  { mood: "좋아", art: "sun", caption: "오늘의 그림" },
  { mood: "그냥 그래", art: "house", caption: "오늘의 그림" },
  { mood: "슬퍼", art: "cat", caption: "오늘의 그림" },
];

/** 책 한 권의 장들. 12월은 5장(15~19일), 나머지는 1장. 오늘 쓴 장이 있으면 12월 끝 장을 그걸로 바꾼다. */
export function entriesFor(book: Book, today?: Entry | null): Entry[] {
  const base = book.month === 12 ? DEC : [OTHER[book.month % OTHER.length]];
  const out = base.slice(0, book.pages).map((e, i) => ({ ...e, date: dateLabel(new Date(2026, book.month - 1, (book.month === 12 ? 15 : 10) + i)) }));
  if (book.month === 12 && today) out[out.length - 1] = today;
  return out;
}

/** 두 장씩 펼침면으로 묶는다. 마지막 펼침면이 K-03, 그 앞은 K-22. */
export const spreadsOf = (entries: Entry[]) =>
  Array.from({ length: Math.ceil(entries.length / 2) }, (_, i) => entries.slice(i * 2, i * 2 + 2));
