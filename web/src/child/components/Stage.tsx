import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { theme } from "../theme";
import Screen from "./Screen";

const { width: W, height: H } = theme.screen;
const fit = () => (typeof window === "undefined" ? 1 : Math.min(window.innerWidth / W, window.innerHeight / H));

const ScaleCtx = createContext(1);
/** 무대 배율. 화면(clientX) 거리를 무대 좌표로 바꿀 때 나눈다. */
export const useStageScale = () => useContext(ScaleCtx);

/** 1440×900 고정 무대. 안쪽은 Figma 좌표 그대로 배치하고, 창 크기에 맞춰 통째로 늘리고 줄인다(남는 곳은 벽 배경). */
export default function Stage({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const [s, setS] = useState(fit);
  useEffect(() => {
    const on = () => setS(fit());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return (
    <Screen>
      <div style={{ position: "relative", width: W * s, height: H * s, margin: "auto", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: W,
            height: H,
            transform: `scale(${s})`,
            transformOrigin: "0 0",
            fontFamily: theme.font.regular,
            ...style,
          }}
        >
          <ScaleCtx.Provider value={s}>{children}</ScaleCtx.Provider>
        </div>
      </div>
    </Screen>
  );
}
