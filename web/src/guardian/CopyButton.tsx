import { useState } from "react";
import { g } from "./theme";

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(text).then(() => setDone(true), () => {});
    window.setTimeout(() => setDone(false), 1500);
  };
  return (
    <button onClick={copy} style={{ width: "100%", minHeight: 52, border: 0, borderRadius: 16, background: g.blueSoft, color: g.blueText, fontFamily: g.title, fontSize: 16, cursor: "pointer" }}>
      {done ? "복사했어요" : "▢ 코드 복사"}
    </button>
  );
}
