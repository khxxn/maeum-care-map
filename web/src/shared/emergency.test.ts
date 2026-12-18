import { describe, expect, it } from "vitest";
import { EMERGENCY_CONTACTS, FIT_PIN } from "./emergency";

describe("emergency", () => {
  it("has 1388, 112, 109", () => {
    expect(EMERGENCY_CONTACTS.map((c) => c.tel)).toEqual(["1388", "112", "109"]);
  });
  it("pin colors follow docs/scoring.md", () => {
    expect([FIT_PIN(90), FIT_PIN(70), FIT_PIN(50), FIT_PIN(49)]).toEqual([
      "red",
      "orange",
      "yellow",
      null,
    ]);
  });
});
