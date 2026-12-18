import type { ButtonHTMLAttributes } from "react";
import { theme } from "../theme";

export default function Button({ style, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      style={{
        minHeight: 58,
        minWidth: 189,
        padding: "10px 24px",
        border: 0,
        borderRadius: theme.radius.pill,
        background: theme.color.primary,
        boxShadow: `0 4px 0 ${theme.color.primaryShadow}`,
        color: theme.color.onPrimary,
        fontFamily: theme.font.regular,
        fontWeight: 700,
        fontSize: theme.font.size.button,
        cursor: "pointer",
        ...style,
      }}
    />
  );
}
