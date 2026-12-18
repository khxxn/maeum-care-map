import { useState } from "react";
import { Link } from "react-router-dom";
import { getGuardianCode, linkedKids } from "../shared/link";
import { CopyButton } from "./CopyButton";
import { KIDS, MOOD_NAME, type Kid } from "./data";
import { g } from "./theme";
import { Avatar, Chevron, Phone, Pill, PrivacyNote } from "./ui";

const LEVEL_PILL = {
  1: { text: "관찰", bg: g.blueSoft, fg: g.blueText },
  2: { text: "조치 필요", bg: g.orangeSoft, fg: g.orange },
  3: { text: "즉시 조치", bg: g.redSoft, fg: g.red },
} as const;
export const MOOD_TONE = {
  좋: { bg: g.greenSoft, fg: g.green },
  걱: { bg: g.orangeSoft, fg: g.orange },
  나: { bg: g.nightSoft, fg: g.slate },
  "-": { bg: g.slateSoft, fg: g.slate },
} as const;

function KidCard({ kid }: { kid: Kid }) {
  const pill = LEVEL_PILL[kid.level];
  const tone = MOOD_TONE[kid.today.mood];
  return (
    <Link to={`/guardian/child/${kid.id}`} style={{ display: "block", background: g.card, borderRadius: 20, boxShadow: g.shadow, padding: 20, textDecoration: "none", color: g.ink }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Avatar name={kid.name} tone={kid.level === 1 ? "blue" : "green"} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: g.title, fontSize: 18 }}>{kid.name}</div>
          <div style={{ fontSize: 13, color: g.sub }}>{kid.grade}</div>
        </div>
        <Pill bg={pill.bg} fg={pill.fg}>{pill.text}</Pill>
        <Chevron />
      </div>
      <div style={{ marginTop: 16, background: g.bg, borderRadius: 14, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, fontSize: 13 }}>
        <span style={{ color: g.sub }}>오늘</span>
        <Pill bg={tone.bg} fg={tone.fg}>{MOOD_NAME[kid.today.mood]}</Pill>
        <span>{kid.today.time ? `${kid.today.time}에 썼어요` : "아직 쓰지 않았어요"}</span>
      </div>
    </Link>
  );
}

// P2-1 홈·자녀 목록. 자녀가 없으면(P2-2) 연결 안내만.
export default function Home() {
  const [ids] = useState(linkedKids);
  const kids = KIDS.filter((k) => ids.includes(k.id));
  const focus = kids.find((k) => k.level >= 2);
  return (
    <Phone style={{ padding: "48px 20px 24px", boxSizing: "border-box", minHeight: "100vh", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 13, color: g.sub }}>12월 18일 금요일</div>
          <h1 style={{ margin: "4px 0 0", fontFamily: g.title, fontWeight: 400, fontSize: 28 }}>우리 아이</h1>
        </div>
        <Link to="/guardian/settings" aria-label="설정" style={{ width: 48, height: 48, borderRadius: 24, background: g.card, boxShadow: g.shadow, display: "grid", placeItems: "center", color: g.ink, fontSize: 20, textDecoration: "none" }}>⚙</Link>
      </div>

      {focus && (
        <Link to={`/guardian/child/${focus.id}`} style={{ display: "flex", alignItems: "center", gap: 12, background: g.blue, color: "#fff", borderRadius: 20, padding: "18px 20px", textDecoration: "none" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: g.title, fontSize: 18 }}>⚠ {focus.name}이를 살펴볼 때예요</div>
            <div style={{ marginTop: 6, fontSize: 13 }}>{focus.homeNote}</div>
          </div>
          <Chevron />
        </Link>
      )}

      {kids.length === 0 ? (
        <section style={{ background: g.card, borderRadius: 24, boxShadow: g.shadow, padding: 32, textAlign: "center" }}>
          <div aria-hidden style={{ width: 64, height: 64, borderRadius: 32, background: g.blueSoft, color: g.blue, display: "grid", placeItems: "center", margin: "0 auto 16px", fontSize: 28 }}>🔗</div>
          <h2 style={{ margin: 0, fontFamily: g.title, fontWeight: 400, fontSize: 18 }}>아직 연결된 아이가 없어요</h2>
          <p style={{ margin: "12px 0 20px", color: g.sub, fontSize: 15, lineHeight: "24px" }}>아이 기기의 마음일기 앱에서 아래 코드를 입력하면 아이의 마음 신호를 볼 수 있어요.</p>
          <div style={{ margin: "0 0 16px", fontFamily: g.title, fontSize: 36 }}>{getGuardianCode()}</div>
          <CopyButton text={getGuardianCode()} />
        </section>
      ) : (
        <>
          <h2 style={{ margin: "8px 0 0", fontFamily: g.title, fontWeight: 400, fontSize: 18 }}>자녀 {kids.length}명</h2>
          {kids.map((k) => <KidCard key={k.id} kid={k} />)}
          <Link to="/guardian/links" style={{ background: g.blueSoft, color: g.blueText, borderRadius: 16, minHeight: 52, display: "grid", placeItems: "center", fontFamily: g.title, fontSize: 17, textDecoration: "none" }}>+ 자녀 연결하기</Link>
        </>
      )}

      <div style={{ flex: 1 }} />
      <PrivacyNote>아이의 글과 그림은 보이지 않아요. 자주 나온 이야기만 보여요.</PrivacyNote>
    </Phone>
  );
}

