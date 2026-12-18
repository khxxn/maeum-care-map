import type { ReactNode } from "react";
import pogeun from "../assets/pogeun.svg";
import sparkle from "../assets/sparkle.svg";
import { theme } from "../theme";
import Card from "./Card";

/** 포근이 캐릭터 + 오른쪽에 말풍선 줄들. 한 줄이 한 풍선. */
export default function PogeunBubble({
  lines,
  children,
}: {
  lines?: ReactNode[];
  children?: ReactNode;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 107 }}>
      <div aria-hidden style={{ position: "relative", width: 341, height: 284, flexShrink: 0 }}>
        <img
          src={pogeun}
          alt=""
          style={{ position: "absolute", left: 12, top: 43, width: 310, height: 197 }}
        />
        <img
          src={sparkle}
          alt=""
          style={{ position: "absolute", left: 235, top: 0, width: 106, height: 106 }}
        />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: theme.space.gap,
          alignItems: "flex-start",
        }}
      >
        {lines?.map((l, i) => (
          <Card key={i} tail style={{ maxWidth: 544 }}>
            {l}
          </Card>
        ))}
        {children}
      </div>
    </div>
  );
}
