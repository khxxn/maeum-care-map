import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import welfareUrl from "../../../data/raw/seoul-child-youth-welfare.geojson?url";
import type { PlaceRec } from "../shared/api";
import { FIT_PIN } from "../shared/emergency";
import { MAP_MIN_COUNT, TAG_LABEL, kidById, serverTags } from "./data";
import { usePlaces } from "./usePlaces";
import { g } from "./theme";
import { BackBar, Chevron, Phone, PhoneIcon, Pill } from "./ui";
import WelfareMap from "./WelfareMap";
import { PILDONG, TYPES, distLabel, distM, hoursLabel, latLng, typeInfo, typesForTags, type ServiceType, type WelfareFeature } from "./welfare";

/** 지도 핀을 누르면 뜨는 카드. 한 건물에 서비스가 여럿이면 다 보여 준다. */
function PinCard({ f, onClose }: { f: WelfareFeature; onClose: () => void }) {
  const p = f.properties;
  const phone = p.services.find((s) => s.phone)?.phone;
  return (
    <article aria-label={`${p.name} 정보`} style={{ background: "#fff", borderRadius: 20, padding: 16, border: `1.5px solid ${g.blueBar}` }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <div style={{ flex: 1 }}>
          <b style={{ fontFamily: g.title, fontWeight: 400, fontSize: 17 }}>{p.name}</b>
          <span style={{ display: "block", fontSize: 13, color: g.sub }}>{p.address} · 필동 중심에서 {distLabel(distM(PILDONG, latLng(f)))}</span>
        </div>
        <button aria-label="닫기" onClick={onClose} style={{ width: 48, height: 48, margin: -8, border: 0, background: "none", fontSize: 20, color: g.sub, cursor: "pointer" }}>✕</button>
      </div>
      <ul style={{ listStyle: "none", margin: "12px 0", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
        {p.services.map((s, i) => {
          const t = typeInfo(s.type);
          const facts = [s.subtype, s.target_age, hoursLabel(s), s.capacity ? `정원 ${s.capacity}명` : null].filter(Boolean);
          return (
            <li key={i} style={{ borderTop: i ? `1px solid ${g.line}` : 0, paddingTop: i ? 10 : 0 }}>
              <Pill bg={`${t.color}1f`} fg={t.color}>{t.label}</Pill>
              {s.name !== p.name && <b style={{ marginLeft: 6, fontSize: 14 }}>{s.name}</b>}
              {facts.length > 0 && <span style={{ display: "block", marginTop: 6, fontSize: 13, color: g.sub }}>{facts.join(" · ")}</span>}
              {s.application_note && <span style={{ display: "block", marginTop: 6, fontSize: 13, color: g.orange }}>{s.application_note}</span>}
            </li>
          );
        })}
      </ul>
      <div style={{ display: "flex", gap: 8 }}>
        {phone && <a href={`tel:${phone}`} style={{ flex: 1, minHeight: 48, borderRadius: 14, background: g.blue, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, textDecoration: "none", fontFamily: g.title, fontSize: 16 }}><PhoneIcon /> 전화하기</a>}
        <a href={`https://map.kakao.com/?q=${encodeURIComponent(p.address)}`} target="_blank" rel="noreferrer" style={{ flex: 1, minHeight: 48, borderRadius: 14, background: g.blueSoft, color: g.blueText, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontFamily: g.title, fontSize: 16 }}>➤ 길찾기</a>
      </div>
      {!phone && <p style={{ margin: "8px 0 0", fontSize: 12, color: g.sub }}>공공데이터에 전화번호가 없어요.</p>}
    </article>
  );
}

/** 카드 알약: 맞는 태그 + 운영시간 + 정원. 공공데이터에 있는 것만. */
export const placePills = (p: PlaceRec) => [
  ...p.tags.map((t) => TAG_LABEL[t] ?? t),
  p.open_at_slot === null ? "운영시간 확인" : p.open_at_slot ? "그 시간대 운영" : "그 시간대 운영 안 함",
  ...(p.capacity ? [`정원 ${p.capacity}명`] : []),
];

const TAG_TONE = (t: string) => (t.startsWith("남은") ? { bg: g.greenSoft, fg: g.green } : t.includes("확인") ? { bg: g.slateSoft, fg: g.slate } : { bg: g.blueSoft, fg: g.blueText });

// P5 추천 기관 지도(공공데이터). 목록은 서버가 자격 필터 → 적합도(docs/scoring.md) 순으로 준다. 수준 2 이상일 때만 들어온다.
export default function MapPage() {
  const { kidId } = useParams();
  const kid = kidById(kidId);
  const [features, setFeatures] = useState<WelfareFeature[] | null>(null);
  const [failed, setFailed] = useState(false);
  // 아이 태그(보호자용 이름) → 서버 태그 → 먼저 켜 둘 기관 유형
  const [on, setOn] = useState<ReadonlySet<ServiceType>>(() =>
    typesForTags(kid ? serverTags(kid, MAP_MIN_COUNT) : []),
  );
  const [selected, setSelected] = useState<WelfareFeature | null>(null);
  const recs = usePlaces(kid);
  useEffect(() => {
    fetch(welfareUrl)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { features: WelfareFeature[] }) => setFeatures(d.features))
      .catch(() => setFailed(true));
  }, []);
  const near = useMemo(() => {
    const n: Partial<Record<ServiceType, number>> = {};
    for (const f of features ?? []) if (distM(PILDONG, latLng(f)) <= 2000) for (const t of f.properties.types) n[t] = (n[t] ?? 0) + 1;
    return n;
  }, [features]);
  const toggle = (t: ServiceType) => setOn((s) => { const n = new Set(s); if (n.has(t)) n.delete(t); else n.add(t); return n; });
  if (!kid) return <Navigate to="/guardian/home" replace />;
  if (kid.level < 2) return <Navigate to={`/guardian/child/${kid.id}`} replace />;
  const places = Array.isArray(recs) ? recs : [];
  const labels = [...new Set(places.flatMap((p) => p.tags))].map((t) => `'${TAG_LABEL[t] ?? t}'`).join("·");
  return (
    <Phone style={{ paddingBottom: 24 }}>
      <BackBar to={`/guardian/child/${kid.id}`} title="추천 기관" sub={`${kid.name} · 서울 중구 필동`} right={<button onClick={() => document.getElementById("place-list")?.scrollIntoView({ behavior: "smooth" })} style={{ minHeight: 48, border: 0, background: "none", cursor: "pointer", padding: 0 }}><Pill bg="#fff" fg={g.ink}>☰ 목록</Pill></button>} />
      {/* zIndex 0: Leaflet 패널(z 400~1000)이 아래 목록 위로 올라오지 않게 쌓임 맥락을 가둔다 */}
      <div style={{ position: "relative", zIndex: 0, height: 340, margin: "0 0 -24px", background: "#e9edf0", overflow: "hidden" }}>
        {features ? <WelfareMap features={features} on={on} selectedId={selected?.id ?? null} onSelect={setSelected} /> : (
          <p style={{ margin: 0, padding: 24, fontSize: 13, color: g.sub }}>{failed ? "지도 자료를 불러오지 못했어요. 아래 목록으로 확인해 주세요." : "지도를 불러오는 중이에요…"}</p>
        )}
        <div role="group" aria-label="기관 유형" style={{ position: "absolute", left: 0, right: 0, top: 12, zIndex: 1000, display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none", padding: "0 16px" }}>
          {TYPES.map((t) => {
            const active = on.has(t.type);
            return (
              <button key={t.type} aria-pressed={active} onClick={() => toggle(t.type)} style={{ flex: "none", minHeight: 40, padding: "0 14px", borderRadius: 20, border: 0, background: active ? t.color : "#fff", color: active ? "#fff" : g.ink, boxShadow: g.shadow, fontFamily: g.title, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                {!active && <b style={{ color: t.color }}>●</b>}
                {t.label} {near[t.type] ?? 0}
              </button>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 16, bottom: 30, zIndex: 1000, fontSize: 10, color: g.sub, background: "#ffffffcc", padding: "2px 6px", borderRadius: 4 }}>
          숫자는 2km 안 · 출처: 서울 열린데이터광장, 공공데이터포털 청소년안전망(2025.11), 서울시 급식지원 안내
        </div>
      </div>
      <section id="place-list" style={{ position: "relative", background: g.bg, borderRadius: "24px 24px 0 0", padding: "24px 20px 0", display: "flex", flexDirection: "column", gap: 16 }}>
        {selected && <PinCard f={selected} onClose={() => setSelected(null)} />}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <h2 style={{ margin: 0, fontFamily: g.title, fontWeight: 400, fontSize: 20 }}>{kid.name}이에게 맞는 기관 {places.length}곳</h2>
            <span style={{ fontSize: 12, color: g.sub }}>적합도 순</span>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: g.sub }}>
            {recs === null ? "기관을 찾는 중이에요…" : recs === "failed" ? "추천 목록을 불러오지 못했어요. 위 지도에서 직접 찾아 주세요." : places.length ? `${labels}에 맞고, 이용 자격이 안 되는 곳은 뺐어요.` : "지금 이야기에 맞는 기관이 근처에 없어요."}
          </p>
        </div>
        {places.map((p, i) => {
          const top = i === 0;
          const pin = FIT_PIN(p.fit);
          const fg = pin === "red" ? g.red : g.orange;
          return (
            <article key={p.id} style={{ background: "#fff", borderRadius: 20, padding: 16, border: top ? "1.5px solid #f6b9c0" : `1px solid ${g.line}` }}>
              <Link to={`/guardian/place/${encodeURIComponent(p.id)}?kid=${kid.id}`} style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none", color: g.ink, minHeight: 56 }}>
                <span style={{ width: 56, height: 56, borderRadius: 14, background: pin === "red" ? g.redSoft : g.orangeSoft, color: fg, display: "grid", placeItems: "center", textAlign: "center", fontFamily: g.title, fontSize: 20, lineHeight: 1 }}>
                  {p.fit}%<small style={{ fontFamily: g.body, fontSize: 11 }}>적합도</small>
                </span>
                <span style={{ flex: 1 }}>
                  <b style={{ fontFamily: g.title, fontWeight: 400, fontSize: 16 }}>{p.name}</b>
                  <span style={{ display: "block", fontSize: 13, color: g.sub }}>{typeInfo(p.type as ServiceType).label} · {distLabel(p.distance_km * 1000)}</span>
                </span>
                <Chevron />
              </Link>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "12px 0" }}>
                {placePills(p).map((t) => <Pill key={t} bg={TAG_TONE(t).bg} fg={TAG_TONE(t).fg}>{t}</Pill>)}
              </div>
              {top && (
                <div style={{ display: "flex", gap: 8 }}>
                  {p.phone && <a href={`tel:${p.phone}`} style={{ flex: 1, minHeight: 48, borderRadius: 14, background: g.blue, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, textDecoration: "none", fontFamily: g.title, fontSize: 16 }}><PhoneIcon /> 전화하기</a>}
                  <a href={`https://map.kakao.com/?q=${encodeURIComponent(p.address)}`} target="_blank" rel="noreferrer" style={{ flex: 1, minHeight: 48, borderRadius: 14, background: g.blueSoft, color: g.blueText, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontFamily: g.title, fontSize: 16 }}>➤ 길찾기</a>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </Phone>
  );
}
