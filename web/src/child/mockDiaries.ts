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
