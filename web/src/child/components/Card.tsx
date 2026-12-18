import type { CSSProperties, ReactNode } from "react";
import { theme } from "../theme";

/** 흰 카드. tail이면 왼쪽 아래 모서리가 뾰족한 말풍선 모양. */
export default function Card({
  children,
  tail,
  style,
}: {
  children: ReactNode;
  tail?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        background: theme.color.surface,
        color: theme.color.ink,
        fontFamily: theme.font.regular,
        fontSize: theme.font.size.body,
        lineHeight: `${theme.font.lineHeight}px`,
        padding: `${theme.space.bubbleY}px ${theme.space.bubbleX}px`,
        borderRadius: tail ? theme.radius.bubble : 22,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
