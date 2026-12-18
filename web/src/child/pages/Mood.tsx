import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import iconBack from "../assets/icon-back.svg";
import angry from "../assets/mood-angry.svg";
import good from "../assets/mood-good.svg";
import sad from "../assets/mood-sad.svg";
import soso from "../assets/mood-soso.svg";
import worry from "../assets/mood-worry.svg";
import Card from "../components/Card";
import Header from "../components/Header";
import IconButton from "../components/IconButton";
import PogeunArt from "../components/PogeunArt";
import Stage from "../components/Stage";
import { saveMood } from "../session";
import { theme } from "../theme";

const MOODS = [
  { label: "좋아", icon: good },
  { label: "그냥 그래", icon: soso },
  { label: "슬퍼", icon: sad },
  { label: "화나", icon: angry },
  { label: "걱정돼", icon: worry },
];

const reduceMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** K-05 기분 고르기. 누르면 K-05b("기분 고름") 상태로 350ms 보였다가 그리기(K-23)로 간다. 기분은 메모리에만 둔다. */
export default function Mood() {
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    if (!picked) return;
    const id = window.setTimeout(() => navigate("/write/draw"), 350);
    return () => window.clearTimeout(id);
  }, [picked, navigate]);

  const pick = (label: string) => {
    if (picked) return;
    saveMood(label);
    if (reduceMotion()) return navigate("/write/draw");
    setPicked(label);
  };

  return (
    <Stage>
      <div style={{ position: "absolute", inset: 0, padding: "22px 24px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <Header title="오늘 한 장" sub="1. 기분 고르기" left={<IconButton label="책장으로" icon={iconBack} onClick={() => navigate("/shelf")} />} />
        <div style={{ flex: 1, width: 1200, display: "flex", alignItems: "center", gap: 73, paddingLeft: 53, paddingBottom: 16, boxSizing: "border-box" }}>
          <div aria-hidden style={{ width: 193, height: 125, overflow: "hidden", flexShrink: 0 }}>
            <PogeunArt width={192} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
            <Card tail>오늘 기분은 어때?</Card>
            <div style={{ display: "flex", gap: 16 }} role="group" aria-label="오늘 기분">
              {MOODS.map((m) => (
                <button
                  key={m.label}
                  onClick={() => pick(m.label)}
                  aria-pressed={picked === m.label}
                  style={{
                    height: 120,
                    minWidth: 118,
                    padding: "0 20px",
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    background: theme.color.surface,
                    border: `3px solid ${picked === m.label ? theme.color.yellow : theme.color.surface}`,
                    boxShadow: picked === m.label ? `0 0 0 3px ${theme.color.yellow}` : "none",
                    opacity: picked && picked !== m.label ? 0.55 : 1,
                    borderRadius: 22,
                    cursor: "pointer",
                    color: theme.color.ink,
                    fontFamily: theme.font.regular,
                    fontSize: 21.6,
                    transition: "opacity .2s, box-shadow .2s",
                  }}
                >
                  <img src={m.icon} alt="" width={44} height={44} />
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
}
