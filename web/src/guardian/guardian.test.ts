// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { KIDS, applySummary, kidById, serverTags } from "./data";
import { GUARDIAN_ROUTES } from "./routes";
import { FIT_PIN } from "../shared/emergency";

describe("보호자 앱(mock)", () => {
  it("라우트 경로가 겹치지 않는다", () => {
    const paths = GUARDIAN_ROUTES.map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
  });
  it("핀 색 기준을 따른다", () => {
    expect([90, 89, 70, 69, 50, 49].map(FIT_PIN)).toEqual(["red", "orange", "orange", "yellow", "yellow", null]);
  });
  it("자녀 데이터에 원문 필드가 없다", () => {
    const allowed = ["id", "name", "grade", "level", "today", "moods", "tags", "summary", "openers", "homeNote"];
    for (const k of KIDS) expect(Object.keys(k).every((key) => allowed.includes(key))).toBe(true);
  });
});

describe("아이 앱 기록 반영", () => {
  it("서버 태그 횟수를 더하고 3회 이상이면 수준 2, 여러 번 불러도 두 번 더하지 않는다", () => {
    const s = { level: 2, tags: [{ tag: "#혼자있음", count: 3 }] };
    applySummary("jimin", s);
    applySummary("jimin", s);
    const kid = kidById("jimin")!;
    expect(kid.level).toBe(2);
    expect(kid.tags[0]).toEqual({ name: "혼자 있는 시간", count: 3 });
    expect(kid.homeNote).toContain("혼자 있는 시간");
    applySummary("jimin", { level: 1, tags: [], wrote_today: true, today_mood: "걱정돼" });
    expect(kid.today).toEqual({ mood: "걱", time: "방금 전" });
    applySummary("jimin", { level: 0, tags: [] });
    expect(kid.level).toBe(1);
    expect(kid.today.time).toBe("오후 4시"); // mock 값으로 돌아간다
  });
  it("서버 기록이 있으면 요약 문장·첫마디·기분 줄을 다시 만든다", () => {
    const moods = Array<string | null>(14).fill(null);
    moods[13] = "슬퍼";
    applySummary("jimin", { level: 2, tags: [{ tag: "#혼자있음", count: 3 }], moods });
    const kid = kidById("jimin")!;
    expect(kid.summary).toContain("'혼자 있는 시간' 이야기가 3번");
    expect(kid.openers[0]).toBe("오늘 학교 끝나고 뭐 했어?");
    expect(kid.moods[13]).toBe("나");
    expect(serverTags(kid)).toContain("#혼자있음");
    applySummary("jimin", { level: 0, tags: [] });
    expect(kid.summary).toContain("대부분 '좋음'"); // 기록이 없으면 mock 문장
  });
});

describe("자녀 연결(mock)", () => {
  it("기본은 둘 다 연결, 해제하면 빠지고 코드로 다시 연결된다", async () => {
    const { linkedKids, unlinkKid, linkByCode, isValidCode, getGuardianCode, regenerateCode } = await import("../shared/link");
    localStorage.clear();
    expect(linkedKids()).toEqual(["jimin", "seojun"]);
    unlinkKid("seojun");
    expect(linkedKids()).toEqual(["jimin"]);
    expect(isValidCode("nope")).toBe(false);
    expect(linkByCode(getGuardianCode())).toBe("seojun"); // 보호자 코드는 아직 안 이어진 자녀를 잇는다
    expect(linkedKids()).toEqual(["jimin", "seojun"]);
    expect(linkByCode("maeum-0001")).toBe("jimin");
    const old = getGuardianCode();
    expect(regenerateCode()).not.toBe("");
    expect(isValidCode(getGuardianCode())).toBe(true);
    expect(old).toBeTruthy();
  });
});
