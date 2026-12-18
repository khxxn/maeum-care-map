import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { getGuardianCode } from "../shared/link";
import { BottomButton, HouseholdForm, NicknameForm, RegionForm } from "./forms";
import { DEFAULT_PROFILE, loadProfile, saveProfile, type Profile } from "./profile";
import { g } from "./theme";
import { BackBar, Card, Phone } from "./ui";
import { CopyButton } from "./CopyButton";

const TERMS = [
  { id: "t1", text: "[필수] 서비스 이용약관", required: true },
  { id: "t2", text: "[필수] 개인정보 수집·이용", required: true },
  { id: "t3", text: "[필수] 만 14세 미만 자녀 정보 법정대리인 동의", required: true },
  { id: "t4", text: "[선택] 서비스 개선 알림", required: false },
];

const TITLES = [
  ["서비스 이용에 동의해 주세요", "아이의 마음을 안전하게 지키는 데 꼭 필요한 동의만 받아요."],
  ["어떻게 불러 드릴까요?", "앱 안에서만 쓰는 이름이에요. 실명은 받지 않아요."],
  ["사는 지역을 알려 주세요", "가까운 기관을 찾는 데만 써요. 동 단위까지만 받아요."],
  ["우리 집 정보를 알려 주세요", "받을 수 있는 지원만 골라 드리려고 물어요. 모르면 '모름'을 골라도 괜찮아요."],
  ["아이 기기와 연결해요", "아이 기기의 마음일기 앱에서 이 코드를 입력하면 연결돼요."],
];

// P1-1~5 온보딩(회원가입). /guardian/onboarding/1~5. 입력은 이 기기에만 저장한다.
export default function Onboarding() {
  const { step: raw } = useParams();
  const step = Number(raw);
  const navigate = useNavigate();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [p, setP] = useState<Profile>(() => loadProfile() ?? DEFAULT_PROFILE);
  if (!(step >= 1 && step <= 5)) return <Navigate to="/guardian/onboarding/1" replace />;

  const allRequired = TERMS.filter((t) => t.required).every((t) => checked[t.id]);
  const allChecked = TERMS.every((t) => checked[t.id]);
  const go = (n: number) => navigate(`/guardian/onboarding/${n}`);
  const next = () => {
    if (step < 5) {
      if (step > 1) saveProfile(p);
      return go(step + 1);
    }
    navigate("/guardian/home");
  };
  const [title, sub] = TITLES[step - 1];

  return (
    <Phone style={{ minHeight: "100vh", display: "flex", flexDirection: "column", padding: "0 20px 32px", boxSizing: "border-box" }}>
      <div style={{ marginInline: -20 }}>
        <BackBar to={step === 1 ? "/guardian/login" : undefined} title="" right={<span style={{ color: g.sub, fontFamily: g.title, fontSize: 15 }}>{step} / 5</span>} />
      </div>
      <div aria-hidden style={{ height: 8, borderRadius: 4, background: g.blueSoft }}>
        <div style={{ width: `${step * 20}%`, height: 8, borderRadius: 4, background: g.blue }} />
      </div>
      <h1 style={{ margin: "24px 0 8px", fontFamily: g.title, fontWeight: 400, fontSize: 24 }}>{title}</h1>
      <p style={{ margin: "0 0 20px", color: g.sub, fontSize: 15, lineHeight: "24px" }}>{sub}</p>

      {step === 1 && (
        <Card style={{ padding: "8px 20px" }}>
          <label style={{ display: "flex", gap: 12, alignItems: "center", minHeight: 52, fontFamily: g.title, fontSize: 16, borderBottom: `1px solid ${g.track}` }}>
            <input type="checkbox" checked={allChecked} onChange={(e) => setChecked(Object.fromEntries(TERMS.map((t) => [t.id, e.target.checked])))} style={{ width: 24, height: 24 }} />
            전체 동의
          </label>
          {TERMS.map((t) => (
            <div key={t.id}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52, fontSize: 14 }}>
                <input id={t.id} type="checkbox" checked={!!checked[t.id]} onChange={(e) => setChecked({ ...checked, [t.id]: e.target.checked })} style={{ width: 24, height: 24 }} />
                <label htmlFor={t.id} style={{ flex: 1 }}>{t.text}</label>
                <button type="button" onClick={() => setOpen(open === t.id ? null : t.id)} style={{ border: 0, background: "none", minHeight: 48, color: g.sub, fontSize: 13, cursor: "pointer" }}>보기</button>
              </div>
              {open === t.id && <p style={{ margin: "0 0 8px", padding: 12, background: g.bg, borderRadius: 12, fontSize: 13, color: g.sub }}>가상 약관 예시 문구예요. 실제 약관은 서비스 출시 때 넣어요.</p>}
            </div>
          ))}
        </Card>
      )}
      {step === 2 && <NicknameForm nickname={p.nickname} relation={p.relation} onChange={(v) => setP({ ...p, ...v })} />}
      {step === 3 && <RegionForm value={p} onChange={(v) => setP({ ...p, ...v })} />}
      {step === 4 && <HouseholdForm value={p} onChange={(v) => setP({ ...p, ...v })} />}
      {step === 5 && (
        <>
          <Card style={{ textAlign: "center" }}>
            <div style={{ fontSize: 13, color: g.sub }}>내 연결 코드</div>
            <div style={{ margin: "12px 0 16px", fontFamily: g.title, fontSize: 36, letterSpacing: 1 }}>{getGuardianCode()}</div>
            <CopyButton text={getGuardianCode()} />
          </Card>
          <Card style={{ marginTop: 16, fontSize: 14, lineHeight: "32px" }}>
            {["아이 기기에서 마음일기 앱을 열어요", "'보호자 연결'을 눌러요", "위 코드를 입력해요"].map((s, i) => (
              <div key={s}><b style={{ color: g.blue, marginRight: 12 }}>{i + 1}</b>{s}</div>
            ))}
          </Card>
        </>
      )}

      <div style={{ flex: 1, minHeight: 24 }} />
      <BottomButton onClick={next} disabled={step === 1 && !allRequired}>{step === 5 ? "시작하기" : "다음"}</BottomButton>
      {step === 5 && <button onClick={() => navigate("/guardian/home")} style={{ marginTop: 8, minHeight: 48, border: 0, background: "none", color: g.blueText, fontFamily: g.title, fontSize: 16, cursor: "pointer" }}>나중에 하기</button>}
    </Phone>
  );
}
