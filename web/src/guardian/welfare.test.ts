import { describe, expect, it } from "vitest";
import { PILDONG, distLabel, distM, hoursLabel, pinType, typesForTags, visibleFeatures, type ServiceType, type WelfareFeature } from "./welfare";

const pin = (id: string, types: ServiceType[]): WelfareFeature => ({
  id,
  geometry: { coordinates: [126.9966, 37.5606] },
  properties: { name: id, district: "중구", address: "", types, services: [] },
});

describe("복지자원 지도", () => {
  it("켜 둔 유형이 하나라도 있는 핀만 보이고, 색은 켜 둔 첫 유형", () => {
    const both = pin("a", ["youth_counseling_center", "out_of_school_youth_center"]);
    const meal = pin("b", ["child_meal_application"]);
    const on = new Set<ServiceType>(["out_of_school_youth_center"]);
    expect(visibleFeatures([both, meal], on).map((f) => f.id)).toEqual(["a"]);
    expect(pinType(both, on)).toBe("out_of_school_youth_center");
  });
  it("거리·운영시간 표기", () => {
    expect(distM(PILDONG, PILDONG)).toBe(0);
    expect(Math.round(distM(PILDONG, [PILDONG[0] + 0.009, PILDONG[1]]))).toBeGreaterThan(990); // 위도 0.009° ≈ 1km
    expect(distLabel(452)).toBe("450m");
    expect(distLabel(1430)).toBe("1.4km");
    expect(hoursLabel({ type: "kiwoom_center", name: "", address: "", phone: null, weekday_open: "0900", weekday_close: "2000" })).toBe("평일 09:00~20:00");
    expect(hoursLabel({ type: "child_care_center", name: "", address: "", phone: null, weekday_open: "10:00", weekday_close: "21:00" })).toBe("평일 10:00~21:00");
  });
});

describe("태그 → 먼저 켤 기관 유형", () => {
  it("혼자있음·혼자식사면 아동센터·키움·급식 신청처만, 모르는 태그면 전부", () => {
    expect([...typesForTags(["#혼자있음", "#혼자식사"])].sort()).toEqual(["child_care_center", "child_meal_application", "kiwoom_center"]);
    expect(typesForTags(["모름"]).size).toBe(5);
  });
});
