import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { EMERGENCY_CONTACTS } from "../shared/emergency";
import { MOOD_NAME, kidById, type Level, type Mood } from "./data";
import { MOOD_TONE } from "./Home";
import { g } from "./theme";
import { BackBar, Card, H, PhoneIcon, Phone, Pill, PrimaryLink, PrivacyNote } from "./ui";

const LEVEL_PILL = {
  1: { text: "관찰", bg: g.blueSoft, fg: g.blueText },
  2: { text: "조치 필요", bg: g.orangeSoft, fg: g.orange },
  3: { text: "즉시 조치", bg: g.redSoft, fg: g.red },
} as const;

// 14칸 = 오늘 포함 최근 14일(서버 요약 moods와 같은 창)
const days = () => Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 86400000));
const md = (d: Date) => `${d.getMonth() + 1}.${d.getDate()}`;

function MoodGrid({ moods }: { moods: Mood[] }) {
  const ds = days();
  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <H>최근 14일 기분</H>
        <span style={{ fontSize: 13, color: g.sub }}>{md(ds[0])} - {md(ds[13])}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", rowGap: 8, marginTop: 16 }}>
        {moods.map((m, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div title={MOOD_NAME[m]} style={{ margin: "0 auto", width: 36, height: 36, borderRadius: 18, display: "grid", placeItems: "center", background: MOOD_TONE[m].bg, color: MOOD_TONE[m].fg, fontFamily: g.title, fontSize: 14, outline: i === 13 ? `2px solid ${g.blue}` : "none", outlineOffset: 2 }}>{m}</div>
            <div style={{ fontSize: 11, color: g.sub, marginTop: 2 }}>{ds[i].getDate()}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
        {(["좋", "걱", "나", "-"] as Mood[]).map((m) => (
          <Pill key={m} bg={MOOD_TONE[m].bg} fg={MOOD_TONE[m].fg}>{m} {MOOD_NAME[m]}</Pill>
        ))}
      </div>
    </Card>
  );
}

// P3-1~3 자녀 상세. 신호 수준(1·2·3)에 따라 구성이 달라진다. 아이 원문은 없다.
// 시연용: ?level=3 을 붙이면 수준 3(안전 절차) 화면을 연다. 수준 판정은 api/domain/signal.py 가 하고, 여기선 mock.
export default function Detail() {
  const { kidId } = useParams();
  const [params] = useSearchParams();
  const kid = kidById(kidId);
  if (!kid) return <Navigate to="/guardian/home" replace />;
  const forced = Number(params.get("level"));
  const level = ([1, 2, 3].includes(forced) ? forced : kid.level) as Level;
  const pill = LEVEL_PILL[level];
  const tone = MOOD_TONE[kid.today.mood];
  const max = Math.max(...kid.tags.map((t) => t.count), 1);

  return (
    <Phone style={{ paddingBottom: 24 }}>
      <BackBar
        to="/guardian/home"
        title={kid.name}
        sub={kid.grade}
        right={<Pill bg={pill.bg} fg={pill.fg}>{pill.text}</Pill>}
      />
      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 16 }}>
        {level === 3 && (
          <section style={{ background: g.redSoft, borderRadius: 20, padding: 20 }}>
            <h2 style={{ margin: 0, fontFamily: g.title, fontWeight: 400, fontSize: 20, color: g.ink }}>⚠ 지금 바로 도움이 필요할 수 있어요</h2>
            <p style={{ margin: "12px 0 16px", fontSize: 15, lineHeight: "24px" }}>아이 곁에 있어 주시고, 아래 번호로 바로 상담받아 주세요.</p>
            <div style={{ background: "#fff", borderRadius: 16, padding: "4px 16px" }}>
              {EMERGENCY_CONTACTS.map((c, i) => (
                <a key={c.tel} href={`tel:${c.tel}`} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52, padding: "6px 0", textDecoration: "none", color: g.ink, borderTop: i ? `1px solid ${g.track}` : "none", fontSize: 15 }}>
                  <span aria-hidden style={{ width: 36, height: 36, borderRadius: 18, background: g.redSoft, color: g.red, display: "grid", placeItems: "center" }}><PhoneIcon /></span>
                  <span style={{ flex: 1 }}>{c.name}</span>
                  <b style={{ color: g.red }}>전화</b>
                </a>
              ))}
            </div>
          </section>
        )}

        <Card style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 12, fontSize: 13 }}>
          <b style={{ fontSize: 15 }}>오늘</b>
          <Pill bg={tone.bg} fg={tone.fg}>{MOOD_NAME[kid.today.mood]}</Pill>
          <span style={{ color: g.sub }}>{kid.today.time ? `${kid.today.time}에 썼어요` : "아직 일기를 쓰지 않았어요"}</span>
        </Card>

        {level === 2 && (
          <Card>
            <H size={20}>'{kid.tags[0].name}' 이야기가<br />자주 나와요</H>
            <p style={{ margin: "12px 0 20px", color: g.sub, fontSize: 15, lineHeight: "24px" }}>최근 2주 동안 {kid.tags[0].count}번 나왔어요. 가까운 기관의 도움을 살펴볼까요?</p>
            <PrimaryLink to={`/guardian/child/${kid.id}/map`}>◎ 추천 기관 보기</PrimaryLink>
          </Card>
        )}

        <MoodGrid moods={kid.moods} />

        {level !== 3 && (
          <>
            <Card>
              <H>자주 나온 이야기</H>
              <p style={{ margin: "4px 0 16px", fontSize: 13, color: g.sub }}>2주 동안 아이가 고른 이야기 태그를 세었어요</p>
              {kid.tags.map((t, i) => (
                <div key={t.name} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                    <b>{t.name}</b>
                    <span style={{ color: g.sub }}>{t.count}번</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 4, background: g.track, marginTop: 6 }}>
                    <div style={{ width: `${(t.count / max) * 100}%`, height: 8, borderRadius: 4, background: i === 0 ? g.blue : g.blueBar }} />
                  </div>
                </div>
              ))}
            </Card>
            <Card>
              <H>이번 주 요약</H>
              <p style={{ margin: "4px 0 12px", fontSize: 13, color: g.sub }}>AI가 이야기 태그만 보고 정리했어요</p>
              <p style={{ margin: 0, fontSize: 16, lineHeight: "26px" }}>{kid.summary}</p>
            </Card>
            <h2 style={{ margin: "8px 0 -4px", fontFamily: g.title, fontWeight: 400, fontSize: 18 }}>이렇게 말을 걸어 보세요</h2>
            {kid.openers.map((o) => (
              <Card key={o} style={{ padding: "14px 20px", display: "flex", gap: 12, alignItems: "center", fontSize: 15 }}>
                <span aria-hidden style={{ color: g.green }}>💬</span>
                {o}
              </Card>
            ))}
          </>
        )}

        <PrivacyNote>아이의 글과 그림은 보호자에게 보이지 않아요. AI 결과는 진단이 아니에요.</PrivacyNote>
      </div>
    </Phone>
  );
}
