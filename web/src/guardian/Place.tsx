import { Navigate, useParams, useSearchParams } from "react-router-dom";
import type { PlaceRec } from "../shared/api";
import { CALL_LINE, KIDS, TAG_LABEL, kidById } from "./data";
import { usePlaces } from "./usePlaces";
import { distLabel, typeInfo, type ServiceType } from "./welfare";
import { g } from "./theme";
import { BackBar, Card, H, Phone, PhoneIcon, Pill, PrivacyNote } from "./ui";

function Bar({ label, score, max, note, color = g.blue }: { label: string; score: number; max: number; note: string; color?: string }) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
        <b>{label}</b>
        <span style={{ color: g.sub }}>{score} / {max}점</span>
      </div>
      <div style={{ height: 8, borderRadius: 4, background: g.track, margin: "6px 0" }}>
        <div style={{ width: `${(score / max) * 100}%`, height: 8, borderRadius: 4, background: color }} />
      </div>
      <div style={{ fontSize: 12, color: g.sub, lineHeight: "18px" }}>{note}</div>
    </div>
  );
}

const CHILD_CENTER = ["child_care_center", "kiwoom_center"];

/** 배점 설명(docs/scoring.md 그대로). 공공데이터에 없는 건 "확인 필요"로 적는다. */
function notes(p: PlaceRec) {
  const area = p.tags.map((t) => `'${TAG_LABEL[t] ?? t}'`).join("·");
  const slot = p.open_at_slot === null ? "운영시간은 확인이 필요해요 (10)" : p.open_at_slot ? "아이가 자주 혼자인 시간대에 열어요 (20)" : "그 시간대에는 열지 않아요 (0)";
  const access = p.distance_km <= 1 ? "필동 중심에서 1km 안이에요" : p.distance_km <= 2 ? "필동 중심에서 2km 안이에요" : "필동 중심에서 2km 밖이에요";
  const avail = !CHILD_CENTER.includes(p.type)
    ? "정원 제한 없이 이용할 수 있는 곳이에요"
    : p.capacity
      ? `정원 ${p.capacity}명 · 현원은 공공데이터에 없어 전화로 확인해 주세요`
      : "정원 정보가 없어요. 전화로 확인해 주세요";
  return { need: `${area} 신호 영역과 맞아요 (40) · ${slot}`, access, avail };
}

const ASK: Record<string, string> = {
  child_meal_application: "아동급식 지원 신청 방법이 궁금해요.",
  youth_counseling_center: "상담을 받으려면 어떻게 하면 되는지 궁금해요.",
  out_of_school_youth_center: "아이가 이용할 수 있는 프로그램이 궁금해요.",
};

// P5-1 기관 상세. 적합도는 docs/scoring.md 배점(필요 60 + 접근성 25 + 이용 가능성 15) 그대로 풀어서 보여 준다.
export default function PlacePage() {
  const { placeId } = useParams();
  const [params] = useSearchParams();
  const kid = kidById(params.get("kid") ?? undefined) ?? KIDS.find((k) => k.level >= 2);
  const recs = usePlaces(kid);
  if (!kid) return <Navigate to="/guardian/home" replace />;
  if (recs === null) return <Phone><p style={{ padding: 24, color: g.sub }}>불러오는 중이에요…</p></Phone>;
  const place = Array.isArray(recs) ? recs.find((r) => r.id === placeId) : undefined;
  if (!place) return <Navigate to={`/guardian/child/${kid.id}/map`} replace />;
  const total = place.need + place.access + place.avail;
  const first = place.fit >= 90;
  const n = notes(place);
  const script = [`${kid.grade} 아이의 보호자예요.`, CALL_LINE[place.tags[0]] ?? "아이 돌봄을 알아보고 있어요.", ASK[place.type] ?? "남은 자리와 운영시간이 궁금해요."];
  const none = "공공데이터에 없어요. 전화로 확인해 주세요.";
  const info: [string, string, boolean][] = [
    ["주소", place.address, false],
    ["전화", place.phone ?? "공공데이터에 없어요", !place.phone],
    ["정원", place.capacity ? `${place.capacity}명` : "공공데이터에 없어요", !place.capacity],
    ["운영시간", place.hours ? `평일 ${place.hours}` : none, !place.hours],
  ];

  return (
    <Phone style={{ paddingBottom: 24 }}>
      <BackBar to={`/guardian/child/${kid.id}/map`} title="기관 자세히 보기" sub={`${kid.name} · 서울 중구 필동`} />
      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 16 }}>
        <Card>
          <div style={{ display: "flex", gap: 8 }}>
            <Pill bg={g.slateSoft} fg={g.slate}>{typeInfo(place.type as ServiceType).label}</Pill>
            {place.eligibility === "eligible" ? <Pill bg={g.greenSoft} fg={g.green}>이용 자격 확인됨</Pill> : <Pill bg={g.slateSoft} fg={g.slate}>이용 자격 확인 필요</Pill>}
          </div>
          <h1 style={{ margin: "12px 0 4px", fontFamily: g.title, fontWeight: 400, fontSize: 22 }}>{place.name}</h1>
          <div style={{ fontSize: 13, color: g.sub }}>우리 동네 중심(필동)에서 {distLabel(place.distance_km * 1000)}</div>
          <div style={{ display: "flex", gap: 16, alignItems: "center", background: first ? "#fff0f1" : "#fff4e6", borderRadius: 16, padding: 16, margin: "16px 0" }}>
            <span style={{ width: 64, height: 64, borderRadius: 14, background: first ? g.redSoft : g.orangeSoft, color: first ? g.red : g.orange, display: "grid", placeItems: "center", textAlign: "center", fontFamily: g.title, fontSize: 24, lineHeight: 1 }}>
              {place.fit}%<small style={{ fontFamily: g.body, fontSize: 11 }}>적합도</small>
            </span>
            <div style={{ flex: 1 }}>
              <b style={{ fontFamily: g.title, fontWeight: 400, fontSize: 16 }}>{first ? "가장 잘 맞는 곳이에요" : "문의해 볼 만한 곳이에요"}</b>
              <p style={{ margin: "4px 0 0", fontSize: 13, lineHeight: "19px" }}>{first ? "먼저 연락해 보시길 권해요. 자세한 건 전화로 확인해 주세요." : "남은 자리와 운영시간은 전화로 확인해 주세요."}</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {place.phone && <a href={`tel:${place.phone}`} style={{ flex: 1, minHeight: 52, borderRadius: 16, background: g.blue, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, textDecoration: "none", fontFamily: g.title, fontSize: 16 }}><PhoneIcon /> 전화하기</a>}
            <a href={`https://map.kakao.com/?q=${encodeURIComponent(place.address)}`} target="_blank" rel="noreferrer" style={{ flex: 1, minHeight: 52, borderRadius: 16, background: g.blueSoft, color: g.blueText, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontFamily: g.title, fontSize: 16 }}>➤ 길찾기</a>
          </div>
        </Card>

        <Card>
          <H size={17}>적합도는 이렇게 계산했어요</H>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: g.sub }}>아이의 이야기 태그와 공공데이터만 써서 계산해요</p>
          <Bar label="필요 일치도" score={place.need} max={60} note={n.need} color={g.blueBar} />
          <Bar label="접근성" score={place.access} max={25} note={n.access} />
          <Bar label="이용 가능성" score={place.avail} max={15} note={n.avail} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, paddingTop: 12, borderTop: `1px solid ${g.track}`, fontSize: 14 }}>
            <b>합계</b>
            <b style={{ color: g.red }}>{total} / 100점</b>
          </div>
        </Card>

        <Card>
          <H size={17}>전화할 때 이렇게 말해 보세요</H>
          <p style={{ margin: "4px 0 12px", fontSize: 13, color: g.sub }}>아이의 글이나 그림 내용은 말하지 않아도 돼요</p>
          {script.map((s, i) => (
            <div key={s} style={{ display: "flex", gap: 12, alignItems: "center", background: g.bg, borderRadius: 14, padding: "14px 16px", marginBottom: 8, fontSize: 14 }}>
              <span style={{ width: 24, height: 24, borderRadius: 12, background: g.blueSoft, color: g.blueText, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700 }}>{i + 1}</span>
              {s}
            </div>
          ))}
        </Card>

        <Card>
          <H size={17}>기관 정보</H>
          {info.map(([k, v, missing]) => (
            <div key={k} style={{ display: "flex", gap: 16, marginTop: 14, fontSize: 14, lineHeight: "20px" }}>
              <span style={{ width: 64, color: g.sub, flexShrink: 0 }}>{k}</span>
              <span style={{ color: missing ? g.orange : g.ink }}>{v}</span>
            </div>
          ))}
        </Card>

        <PrivacyNote>
          <b>출처: 서울 열린데이터광장, 공공데이터포털 청소년안전망(2025.11), 서울시 급식지원 안내</b>
          <br />정원과 운영시간은 실시간 정보가 아니에요. 적합도는 안내 순서일 뿐 진단이 아니에요.
        </PrivacyNote>
      </div>
    </Phone>
  );
}
