import { describe, expect, it } from "vitest";
import { KIDS, PLACES } from "./data";
import { GUARDIAN_ROUTES } from "./routes";
import { FIT_PIN } from "../shared/emergency";

describe("보호자 앱(mock)", () => {
  it("라우트 경로가 겹치지 않는다", () => {
    const paths = GUARDIAN_ROUTES.map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
  });
  it("적합도는 배점(60+25+15)과 같고 핀 색 기준을 따른다", () => {
    for (const p of PLACES) {
      expect(p.need + p.access + p.avail).toBe(p.fit);
      expect(p.need).toBeLessThanOrEqual(60);
      expect(p.access).toBeLessThanOrEqual(25);
      expect(p.avail).toBeLessThanOrEqual(15);
    }
    expect([90, 89, 70, 69, 50, 49].map(FIT_PIN)).toEqual(["red", "orange", "orange", "yellow", "yellow", null]);
  });
  it("자녀 데이터에 원문 필드가 없다", () => {
    const allowed = ["id", "name", "grade", "level", "today", "moods", "tags", "summary", "openers", "homeNote"];
    for (const k of KIDS) expect(Object.keys(k).every((key) => allowed.includes(key))).toBe(true);
  });
});
