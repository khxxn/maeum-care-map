// @vitest-environment jsdom
import { fireEvent, render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { analyzeDiary, talk } from "../../shared/api";
import { saveDrawing, saveKidId, session } from "../session";
import Help from "./Help";
import Talk from "./Talk";

vi.mock("../../shared/api", () => ({
  analyzeDiary: vi.fn(async () => ({})),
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

  it("위험어를 입력하면 도움 화면(K-16)으로 가고, 그리기 화면으로 되돌려지지 않는다", async () => {
    Element.prototype.scrollIntoView = vi.fn() as unknown as Element["scrollIntoView"];
    saveDrawing("data:image/png;base64,AA");
    const { findByText, findByLabelText, queryByText } = render(
      <MemoryRouter initialEntries={["/write/talk"]}>
        <Routes>
          <Route path="/write/talk" element={<Talk />} />
          <Route path="/write/draw" element={<p>그리기 화면</p>} />
          <Route path="/help" element={<Help />} />
        </Routes>
      </MemoryRouter>,
    );
    await findByText("그림에 뭘 그렸는지 말해 줄래?");
    fireEvent.change(await findByLabelText("포근이에게 하는 말"), { target: { value: "죽고 싶어" } });
    await findByText("지금 마음이 많이 힘들어 보여");
    await new Promise((r) => setTimeout(r, 80));
    expect(queryByText("지금 마음이 많이 힘들어 보여")).not.toBeNull();
    expect(queryByText("그리기 화면")).toBeNull();
  });

  it("API가 실패하면 기본 공감 문구를 보여 주고 먹구름 종이로 넘어갈 수 있다", async () => {
    Element.prototype.scrollIntoView = vi.fn() as unknown as Element["scrollIntoView"];
    vi.mocked(talk).mockRejectedValueOnce(new Error("503"));
    saveDrawing("data:image/png;base64,AA");
    const { findByText } = render(
      <MemoryRouter>
        <Talk />
      </MemoryRouter>,
    );
    await findByText("오늘 이야기를 들려줘서 고마워. 그 기분, 같이 구겨서 버려 볼까?");
    await findByText("끝내고 먹구름 종이 만들기");
  });

  it("대화가 끝나면 로그인한 자녀 id로 기록을 남긴다", async () => {
    Element.prototype.scrollIntoView = vi.fn() as unknown as Element["scrollIntoView"];
    vi.mocked(talk).mockResolvedValueOnce({ risk: false, emergency_contacts: [], message: "고마워", done: true, step: 4 });
    session.kidId = "seojun";
    saveDrawing("data:image/png;base64,AA");
    const { findByText } = render(
      <MemoryRouter>
        <Talk />
      </MemoryRouter>,
    );
    await findByText("고마워");
    expect(analyzeDiary).toHaveBeenCalledWith("", { imageB64: "data:image/png;base64,AA", kidId: "seojun", mood: undefined });
    session.kidId = null;
  });

  it("새로고침해도 로그인한 자녀가 남고, 중간에 '끝내기'를 눌러도 기록을 남긴다", async () => {
    Element.prototype.scrollIntoView = vi.fn() as unknown as Element["scrollIntoView"];
    vi.mocked(analyzeDiary).mockClear();
    saveKidId("jimin");
    session.kidId = null; // 새로고침으로 메모리가 비워진 상태
    const { readKidForTest } = await import("../session");
    expect(readKidForTest()).toBe("jimin");
    session.kidId = readKidForTest();
    saveDrawing("data:image/png;base64,AA");
    const { findByText } = render(
      <MemoryRouter>
        <Talk />
      </MemoryRouter>,
    );
    fireEvent.click(await findByText(/끝내기 \(질문/));
    expect(analyzeDiary).toHaveBeenCalledTimes(1);
    expect(vi.mocked(analyzeDiary).mock.calls[0][1]).toMatchObject({ kidId: "jimin" });
    saveKidId(null);
  });
});
