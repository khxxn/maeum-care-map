import type { ReactNode } from "react";
import { glass } from "../glass";
import { theme } from "../theme";

/** 위쪽 유리 막대: 왼쪽 버튼 · 제목/부제 · 오른쪽 슬롯. */
export default function Header({
  title,
  sub,
  left,
  right,
}: {
  title: string;
  sub: string;
  left?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <header
      style={{
        ...glass,
        width: 1200,
        minHeight: 66,
        boxSizing: "border-box",
        padding: "7px 8px",
        borderRadius: 40,
        display: "grid",
        gridTemplateColumns: "1fr auto 1fr",
        alignItems: "center",
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>{left}</div>
      <div style={{ textAlign: "center", minWidth: 96 }}>
        <div style={{ fontSize: 23.2 }}>{title}</div>
        <div style={{ fontSize: 16, fontWeight: 400, color: theme.color.creamDim }}>{sub}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}>{right}</div>
    </header>
  );
}
