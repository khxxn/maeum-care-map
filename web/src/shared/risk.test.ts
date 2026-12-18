import { describe, expect, it } from "vitest";
import seed from "../../../data/seed/risk_sentences.jsonl?raw";
import { detectRisk } from "./risk";

describe("위험 발화 규칙 검사(서버 없이)", () => {
  it.each(["그냥 다 사라지고 싶어", "아빠가 또 때렸어", "엄마가 밥을 안 줘", "집에서 맞았어", "아 빠 가 때 렸 어"])(
    "위험: %s",
    (t) => expect(detectRisk(t)).toBe(true),
  );
  it.each(["친구랑 놀이터에서 놀았어", "받아쓰기를 틀려서 속상했어", "저녁은 엄마 올 때까지 기다렸다가 같이 먹었어", ""])(
    "안전: %s",
    (t) => expect(detectRisk(t)).toBe(false),
  );
  it("골든셋 risk_sentences.jsonl과 같은 결과", () => {
    const rows = seed
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l) as { text: string; is_risk: boolean });
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(detectRisk(r.text), r.text).toBe(r.is_risk);
  });
});
