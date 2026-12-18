import type { ReactNode } from "react";
import texture from "../assets/texture.png";
import { screenBackground, theme } from "../theme";

/** 태블릿 가로(1440×900) 기본 배경. */
export default function Screen({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        minWidth: theme.screen.width,
        background: screenBackground,
        fontFamily: theme.font.regular,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <img
        src={texture}
        alt=""
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "15.28%",
          height: "24.44%",
          opacity: 0.12,
        }}
      />
      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column" }}>
        {children}
      </div>
    </div>
  );
}
