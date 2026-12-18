import { describe, expect, it } from "vitest";
import { checkCode } from "./auth";
import { BOOKS, bookById } from "./mockDiaries";
import { SCREENS } from "./routes";
import { fitWithin } from "./draw";
import { isAutoHelp } from "./help";
import { BIN, RUB_AT, inDropZone, levelFor, levelOfPath } from "./tidy";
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
  it("화면 id와 경로가 중복되지 않고 K-14는 없다", () => {
    const ids = SCREENS.map((s) => s.id);
    const paths = SCREENS.map((s) => s.path);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(paths).size).toBe(paths.length);
    expect(ids).not.toContain("K-14");
  });
  it("전용 라우트가 있는 화면은 표에 없고, 도움 화면(K-16)은 어디서도 링크하지 않는다", () => {
    const ids = SCREENS.map((s) => s.id);
    for (const id of ["K-00", "K-01", "K-02", "K-06", "K-07", "K-09", "K-10", "K-15", "K-16", "K-18", "K-21"]) {
      expect(ids).not.toContain(id);
    }
    expect(SCREENS.map((s) => s.path)).not.toContain("/help");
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
  it("휴지통 ±40px 안이면 털어내고 밖이면 돌아온다", () => {
    expect(inDropZone(BIN.cx, BIN.cy)).toBe(true);
    expect(inDropZone(BIN.cx + BIN.half + 40, BIN.cy - BIN.half - 40)).toBe(true);
    expect(inDropZone(BIN.cx + BIN.half + 41, BIN.cy)).toBe(false);
    expect(inDropZone(720, 425)).toBe(false);
  });
});

describe("도움 화면 자동 이동", () => {
  it("자동 이동 state가 있을 때만 열린다", () => {
    expect(isAutoHelp({ auto: true })).toBe(true);
    for (const s of [null, undefined, {}, { auto: "true" }, "auto"]) expect(isAutoHelp(s)).toBe(false);
  });
});
