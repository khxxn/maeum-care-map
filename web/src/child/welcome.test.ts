// @vitest-environment jsdom
import { expect, it } from "vitest";
import { hasSeenWelcome, markWelcomeSeen } from "./welcome";

it("처음 안내는 한 번 본 뒤에만 건너뛴다", () => {
  localStorage.clear();
  expect(hasSeenWelcome()).toBe(false);
  markWelcomeSeen();
  expect(hasSeenWelcome()).toBe(true);
});
