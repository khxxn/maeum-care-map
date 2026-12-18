import { Link, Navigate, useParams } from "react-router-dom";
import { FIT_PIN } from "../shared/emergency";
import { PLACES, kidById } from "./data";
import { g } from "./theme";
import { BackBar, Chevron, Phone, PhoneIcon, Pill } from "./ui";

const PIN = { red: "#e5484d", orange: "#f28c38", yellow: "#f0b400" } as const;
const TAG_TONE = (t: string) => (t.startsWith("남은") ? { bg: g.greenSoft, fg: g.green } : t.includes("확인") ? { bg: g.slateSoft, fg: g.slate } : { bg: g.blueSoft, fg: g.blueText });

// P5 추천 기관 지도(공공데이터). 지도는 가상 배경 위에 핀만 올린 mock. 수준 2 이상일 때만 들어온다.
export default function MapPage() {
  const { kidId } = useParams();
  const kid = kidById(kidId);
  if (!kid) return <Navigate to="/guardian/home" replace />;
  if (kid.level < 2) return <Navigate to={`/guardian/child/${kid.id}`} replace />;
  const places = [...PLACES].sort((a, b) => b.fit - a.fit);
  return (
    <Phone style={{ paddingBottom: 24 }}>
      <BackBar to={`/guardian/child/${kid.id}`} title="추천 기관" sub={`${kid.name} · 서울 중구 필동`} right={<button onClick={() => document.getElementById("place-list")?.scrollIntoView({ behavior: "smooth" })} style={{ minHeight: 48, border: 0, background: "none", cursor: "pointer", padding: 0 }}><Pill bg="#fff" fg={g.ink}>☰ 목록</Pill></button>} />
      <div role="img" aria-label="필동 중심 1km·2km 반경 지도" style={{ position: "relative", height: 340, margin: "0 0 -24px", background: "#e9edf0", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -30, top: 40, width: 160, height: 120, background: "#d5e8d4", borderRadius: 24 }} />
        {[20, 55, 85].map((y) => <div key={y} style={{ position: "absolute", left: 0, right: 0, top: `${y}%`, height: 16, background: "#fff" }} />)}
        {[18, 42, 70].map((x) => <div key={x} style={{ position: "absolute", top: 0, bottom: 0, left: `${x}%`, width: 14, background: "#fff" }} />)}
        <div style={{ position: "absolute", left: "50%", top: "52%", width: 160, height: 160, margin: "-80px 0 0 -80px", border: `1.5px dashed ${g.blue}`, borderRadius: "50%" }} />
        <div style={{ position: "absolute", left: "50%", top: "52%", width: 320, height: 320, margin: "-160px 0 0 -160px", border: `1.5px dashed ${g.blue}`, borderRadius: "50%" }} />
        <span style={{ position: "absolute", left: "50%", top: "52%", width: 16, height: 16, margin: "-8px", borderRadius: 8, background: g.blue, border: "3px solid #fff" }} />
        <span style={{ position: "absolute", left: "50%", top: "calc(52% + 16px)", transform: "translateX(-50%)", background: "#fff", color: g.blueText, fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6 }}>필동 중심</span>
        {places.map((p) => {
          const pin = FIT_PIN(p.fit);
          return pin && (
            <Link key={p.id} to={`/guardian/place/${p.id}?kid=${kid.id}`} aria-label={`${p.name} 적합도 ${p.fit}%`} style={{ position: "absolute", left: `${p.pin.x}%`, top: `${p.pin.y + 14}%`, minWidth: 48, minHeight: 36, padding: "6px 12px", boxSizing: "border-box", background: PIN[pin], color: "#fff", fontFamily: g.title, fontSize: 15, borderRadius: 14, textDecoration: "none", textAlign: "center" }}>
              {p.fit}%
            </Link>
          );
        })}
        <div style={{ position: "absolute", left: 20, bottom: 40, background: "#fff", borderRadius: 14, padding: "6px 14px", fontSize: 11, color: g.sub, display: "flex", gap: 12 }}>
          <span><b style={{ color: PIN.red }}>●</b> 90% 이상</span><span><b style={{ color: PIN.orange }}>●</b> 70~89%</span><span><b style={{ color: PIN.yellow }}>●</b> 50~69%</span>
        </div>
        <div style={{ position: "absolute", left: 20, bottom: 6, fontSize: 10, color: g.sub }}>출처: 공공데이터포털 전국지역아동센터표준데이터 · 2026.06.30 기준</div>
      </div>
      <section id="place-list" style={{ position: "relative", background: g.bg, borderRadius: "24px 24px 0 0", padding: "24px 20px 0", display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <h2 style={{ margin: 0, fontFamily: g.title, fontWeight: 400, fontSize: 20 }}>{kid.name}이에게 맞는 기관 {places.length}곳</h2>
            <span style={{ fontSize: 12, color: g.sub }}>적합도 순</span>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: g.sub }}>'혼자 있는 시간'에 맞고 이용 자격이 되는 곳만 골랐어요.</p>
        </div>
        {places.map((p, i) => {
          const top = i === 0;
          const pin = FIT_PIN(p.fit);
          const fg = pin === "red" ? g.red : g.orange;
          return (
            <article key={p.id} style={{ background: "#fff", borderRadius: 20, padding: 16, border: top ? "1.5px solid #f6b9c0" : `1px solid ${g.line}` }}>
              <Link to={`/guardian/place/${p.id}?kid=${kid.id}`} style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none", color: g.ink, minHeight: 56 }}>
                <span style={{ width: 56, height: 56, borderRadius: 14, background: pin === "red" ? g.redSoft : g.orangeSoft, color: fg, display: "grid", placeItems: "center", textAlign: "center", fontFamily: g.title, fontSize: 20, lineHeight: 1 }}>
                  {p.fit}%<small style={{ fontFamily: g.body, fontSize: 11 }}>적합도</small>
                </span>
                <span style={{ flex: 1 }}>
                  <b style={{ fontFamily: g.title, fontWeight: 400, fontSize: 16 }}>{p.name}</b>
                  <span style={{ display: "block", fontSize: 13, color: g.sub }}>{p.kind} · {p.dist}</span>
                </span>
                <Chevron />
              </Link>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "12px 0" }}>
                {p.tags.map((t) => <Pill key={t} bg={TAG_TONE(t).bg} fg={TAG_TONE(t).fg}>{t}</Pill>)}
              </div>
              {top && (
                <div style={{ display: "flex", gap: 8 }}>
                  <a href={`tel:${p.tel}`} style={{ flex: 1, minHeight: 48, borderRadius: 14, background: g.blue, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, textDecoration: "none", fontFamily: g.title, fontSize: 16 }}><PhoneIcon /> 전화하기</a>
                  <a href={`https://map.kakao.com/?q=${encodeURIComponent(p.name)}`} target="_blank" rel="noreferrer" style={{ flex: 1, minHeight: 48, borderRadius: 14, background: g.blueSoft, color: g.blueText, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontFamily: g.title, fontSize: 16 }}>➤ 길찾기</a>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </Phone>
  );
}
