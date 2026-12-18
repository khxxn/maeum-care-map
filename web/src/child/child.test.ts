import { describe, expect, it } from "vitest";
import { checkCode } from "./auth";
import { BOOKS, bookById, entriesFor, spreadsOf } from "./mockDiaries";
import { ROUTES } from "./routes";
import { fitWithin } from "./draw";
import { monthHash } from "./components/Shelf3D";
import { isAutoHelp } from "./help";
import { BIN, RUB_AT, SHAKE_PX, inDropZone, levelFor, levelOfPath, shakeForce } from "./tidy";
import { theme } from "./theme";

describe("코드 로그인", () => {
  it("맞는 코드는 공백·소문자여도 통과", async () => {
    expect(await checkCode(" maeum-0001 ")).toBe(true);
  });
  it("틀린 코드는 거절", async () => {
    expect(await checkCode("nope")).toBe(false);
    expect(await checkCode("")).toBe(false);
  });
});

describe("라우트", () => {
  const ids: string[] = ROUTES.flatMap((r) => [...r.ids]);
  it("화면 id와 경로가 중복되지 않고 K-14는 없다", () => {
    expect(new Set(ids).size).toBe(ids.length);
    const paths = ROUTES.map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(ids).not.toContain("K-14");
  });
  it("K-00~K-23(K-04·K-14 없음)과 상태 화면이 모두 라우트에 있다", () => {
    const want = Array.from({ length: 24 }, (_, i) => `K-${String(i).padStart(2, "0")}`).filter((id) => id !== "K-14" && id !== "K-04");
    for (const id of want) expect(ids).toContain(id);
  });
});

describe("일기책 쪽 나누기(mock)", () => {
  it("12월은 5장 → 펼침면 3개(K-22 둘 + K-03), 나머지 달은 1장 → 1개", () => {
    expect(entriesFor(bookById("12")!)).toHaveLength(5);
    expect(spreadsOf(entriesFor(bookById("12")!))).toHaveLength(3);
    expect(spreadsOf(entriesFor(bookById("3")!))).toHaveLength(1);
  });
});

describe("일기책 목록(mock)", () => {
  it("12권이고 월·id가 겹치지 않으며 터치 영역 48px 이상", () => {
    expect(BOOKS).toHaveLength(12);
    expect(new Set(BOOKS.map((b) => b.id)).size).toBe(12);
    expect(BOOKS.every((b) => Math.max(b.rect.w, theme.touchMin) >= 48 && b.rect.h >= 48)).toBe(true);
    expect(bookById("12")?.month).toBe(12);
    expect(bookById("99")).toBeUndefined();
  });
});

describe("그림 저장", () => {
  it("긴 변이 768px 이하로 줄고 비율은 유지", () => {
    expect(fitWithin(1392, 700)).toEqual({ w: 768, h: 386 });
    expect(fitWithin(500, 300)).toEqual({ w: 500, h: 300 });
  });
});

describe("마음 정리", () => {
  it("문지른 거리로 펼침 → 구김 → 공", () => {
    expect([0, 359, 360, 899, 900, 5000].map(levelFor)).toEqual([0, 0, 1, 1, 2, 2]);
    expect(RUB_AT.map((_, i) => levelOfPath(["/tidy", "/tidy/crumple", "/tidy/toss"][i]))).toEqual([0, 1, 2]);
  });
  it("흔들기 세기: 중력 뺀 값을 쓰고, 2번 흔들면 구김 3번이면 공", () => {
    expect(shakeForce({ acceleration: { x: 3, y: 4, z: 0 } })).toBe(5);
    expect(shakeForce({ acceleration: { x: null, y: null, z: null }, accelerationIncludingGravity: { x: 0, y: 0, z: 9.8 } })).toBeCloseTo(0);
    expect(shakeForce({})).toBe(0);
    expect([1, 2, 3].map((n) => levelFor(n * SHAKE_PX))).toEqual([0, 1, 2]);
  });
  it("휴지통 ±128px 안이면 털어내고 밖이면 돌아온다", () => {
    expect(inDropZone(BIN.cx, BIN.cy)).toBe(true);
    expect(inDropZone(BIN.cx + BIN.half + 80, BIN.cy - BIN.half - 80)).toBe(true);
    expect(inDropZone(BIN.cx + BIN.half + 81, BIN.cy)).toBe(false);
    expect(inDropZone(720, 425)).toBe(false);
  });
});

describe("도움 화면 자동 이동", () => {
  it("자동 이동 state가 있을 때만 열린다", () => {
    expect(isAutoHelp({ auto: true })).toBe(true);
    for (const s of [null, undefined, {}, { auto: "true" }, "auto"]) expect(isAutoHelp(s)).toBe(false);
  });
});

it("3D 책 두께·높이 배율은 명세 범위 안에서 달마다 고정", () => {
  const h = monthHash("12월");
  expect(h).toBe(monthHash("12월"));
  for (let m = 1; m <= 12; m++) {
    const x = monthHash(`${m}월`);
    expect(1.3 + (x % 5) * 0.1).toBeLessThanOrEqual(1.7 + 1e-9);
    expect(0.86 + (x % 4) * 0.035).toBeLessThanOrEqual(0.965 + 1e-9);
  }
});
