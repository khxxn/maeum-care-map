import type { CSSProperties, ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { g } from "./theme";

export function Phone({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ minHeight: "100vh", background: g.bg, display: "flex", justifyContent: "center" }}>
      <main style={{ width: "100%", maxWidth: 390, position: "relative", fontFamily: g.body, color: g.ink, ...style }}>{children}</main>
    </div>
  );
}

export const Card = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <section style={{ background: g.card, borderRadius: 20, boxShadow: g.shadow, padding: 20, ...style }}>{children}</section>
);

export const H = ({ children, size = 18 }: { children: ReactNode; size?: number }) => (
  <h2 style={{ margin: 0, fontFamily: g.title, fontWeight: 400, fontSize: size }}>{children}</h2>
);

export function Pill({ children, bg, fg }: { children: ReactNode; bg: string; fg: string }) {
  return (
    <span style={{ background: bg, color: fg, fontWeight: 700, fontSize: 13, padding: "4px 12px", borderRadius: 999, whiteSpace: "nowrap" }}>{children}</span>
  );
}

const icon = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const Chevron = ({ dir = "right" }: { dir?: "left" | "right" }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden {...icon}>
    <path d={dir === "right" ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} />
  </svg>
);
export const Lock = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden {...icon} style={{ color: g.blueText, flexShrink: 0 }}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 018 0v3" />
  </svg>
);
export const PhoneIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden {...icon}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
  </svg>
);

export function BackBar({ title, sub, right, to }: { title: string; sub?: string; right?: ReactNode; to?: string }) {
  const navigate = useNavigate();
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "20px 20px 12px" }}>
      <button aria-label="뒤로" onClick={() => (to ? navigate(to) : navigate(-1))} style={{ border: 0, background: "none", width: 48, height: 48, margin: "-8px -8px -8px -12px", cursor: "pointer", color: g.ink, display: "grid", placeItems: "center" }}>
        <Chevron dir="left" />
      </button>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: g.title, fontSize: 22 }}>{title}</div>
        {sub && <div style={{ fontSize: 13, color: g.sub }}>{sub}</div>}
      </div>
      {right}
    </header>
  );
}

/** 모든 보호자 화면 아래의 안내. 아이 원문은 보여 주지 않는다는 약속. */
export const PrivacyNote = ({ children }: { children: ReactNode }) => (
  <div style={{ display: "flex", gap: 12, alignItems: "flex-start", background: g.blueSoft, borderRadius: 16, padding: "16px 20px", fontSize: 13, lineHeight: "20px" }}>
    <Lock />
    <div>{children}</div>
  </div>
);

export function Avatar({ name, tone }: { name: string; tone: "blue" | "green" }) {
  return (
    <span aria-hidden style={{ width: 48, height: 48, borderRadius: 24, background: tone === "blue" ? g.blueSoft : g.greenSoft, color: tone === "blue" ? g.blueText : g.green, display: "grid", placeItems: "center", fontFamily: g.title, fontSize: 18, flexShrink: 0 }}>
      {name[0]}
    </span>
  );
}

export const PrimaryLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 52, borderRadius: 16, background: g.blue, color: "#fff", fontFamily: g.title, fontSize: 17, textDecoration: "none" }}>
    {children}
  </Link>
);
