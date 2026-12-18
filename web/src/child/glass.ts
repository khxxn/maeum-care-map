import type { CSSProperties } from "react";
import { theme } from "./theme";

const { color } = theme;

export const glass: CSSProperties = {
  background: color.glass,
  border: `1px solid ${color.glassBorder}`,
  backdropFilter: "blur(18px)",
  boxShadow: theme.shadow.glass,
  color: color.cream,
  fontFamily: theme.font.regular,
  fontWeight: 700,
};

export const glassPill: CSSProperties = {
  background: color.glass,
  border: `1px solid ${color.glassBorder}`,
  color: color.cream,
  fontFamily: theme.font.regular,
  fontWeight: 700,
  fontSize: 19.2,
  minHeight: 50,
  padding: "10px 24px",
  borderRadius: theme.radius.pill,
  cursor: "pointer",
};
