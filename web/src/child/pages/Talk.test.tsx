// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { saveDrawing } from "../session";
import Talk from "./Talk";

vi.mock("../../shared/api", () => ({
  talk: vi.fn(async () => ({ risk: false, emergency_contacts: [], message: "그림에 뭘 그렸는지 말해 줄래?", done: false, step: 0 })),
}));

describe("포근이 이야기 화면", () => {
  it("scrollIntoView가 Promise를 돌려줘도(최신 Chrome) 마운트·언마운트가 터지지 않는다", async () => {
    Element.prototype.scrollIntoView = vi.fn(() => Promise.resolve()) as unknown as Element["scrollIntoView"];
    saveDrawing("data:image/png;base64,AA");
    const { unmount, findByText } = render(
      <MemoryRouter>
        <Talk />
      </MemoryRouter>,
    );
    await findByText("그림에 뭘 그렸는지 말해 줄래?");
    expect(() => unmount()).not.toThrow();
  });
});
