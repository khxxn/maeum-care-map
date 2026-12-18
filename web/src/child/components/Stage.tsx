import type { CSSProperties, ReactNode } from "react";
import { theme } from "../theme";
import Screen from "./Screen";

/** 1440×900 고정 무대. 안쪽은 Figma 좌표 그대로 배치한다. */
export default function Stage({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <Screen>
      <div
        style={{
          position: "relative",
          width: theme.screen.width,
          height: theme.screen.height,
          margin: "0 auto",
          fontFamily: theme.font.regular,
          ...style,
        }}
      >
        {children}
      </div>
    </Screen>
  );
}
