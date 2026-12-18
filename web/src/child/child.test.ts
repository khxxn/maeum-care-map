import { describe, expect, it } from "vitest";
import { checkCode } from "./auth";
import { SCREENS } from "./routes";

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
  it("K-00은 Login 라우트가 따로 있어 표에 없다", () => {
    expect(SCREENS.map((s) => s.id)).not.toContain("K-00");
  });
});
