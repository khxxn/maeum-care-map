import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { EMERGENCY_CONTACTS } from "../shared/emergency";
import { linkedKids, resetGuardianLink } from "../shared/link";
import { BottomButton, Dialog, HouseholdForm, NicknameForm, RegionForm } from "./forms";
import { clearProfile, loadProfile, saveProfile, type Profile } from "./profile";
import { g } from "./theme";
import { BackBar, Card, Chevron, Phone, PhoneIcon } from "./ui";

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <>
    <div style={{ color: g.sub, fontWeight: 700, fontSize: 14, padding: "8px 4px 0" }}>{title}</div>
    <Card style={{ padding: "4px 20px" }}>{children}</Card>
  </>
);
const Row = ({ to, label, value }: { to: string; label: string; value: string }) => (
  <Link to={to} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 56, textDecoration: "none", color: g.ink, fontSize: 15 }}>
    <span style={{ flex: 1 }}>{label}</span>
    <span style={{ color: g.sub, fontSize: 13 }}>{value}</span>
    <Chevron />
  </Link>
);

// P6 설정 · P6-4 탈퇴 확인(대화상자)
export default function Settings() {
  const navigate = useNavigate();
  const [p] = useState(loadProfile);
  const [news, setNews] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const n = linkedKids().length;
  return (
    <Phone style={{ paddingBottom: 24 }}>
      <BackBar to="/guardian/home" title="설정" />
      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 12 }}>
        <Link to="/guardian/settings/profile" style={{ display: "flex", alignItems: "center", gap: 16, background: "#fff", borderRadius: 20, boxShadow: g.shadow, padding: 20, textDecoration: "none", color: g.ink }}>
          <span aria-hidden style={{ width: 56, height: 56, borderRadius: 28, background: g.blueSoft, color: g.blueText, display: "grid", placeItems: "center", fontFamily: g.title, fontSize: 20 }}>{p.relation[0]}</span>
          <span style={{ flex: 1 }}>
            <b style={{ fontFamily: g.title, fontWeight: 400, fontSize: 18 }}>{p.nickname}</b>
            <span style={{ display: "block", fontSize: 13, color: g.sub }}>보호자 · 자녀 {n}명</span>
          </span>
          <Chevron />
        </Link>
        <Group title="내 정보">
          <Row to="/guardian/settings/region" label="사는 지역" value={`${p.sido.replace("특별시", "")} ${p.sigungu} ${p.dong}`} />
          <Row to="/guardian/settings/household" label="우리 집 정보" value={`${p.houseType} · 급식카드 ${p.card}`} />
        </Group>
        <Group title="자녀">
          <Row to="/guardian/links" label="자녀 연결 관리" value={`${n}명`} />
        </Group>
        <Group title="약관 · 동의">
          <div style={{ display: "flex", alignItems: "center", minHeight: 56, fontSize: 15 }}><span style={{ flex: 1 }}>약관 · 개인정보 처리방침</span><Chevron /></div>
          <label style={{ display: "flex", alignItems: "center", minHeight: 56, fontSize: 15, borderTop: `1px solid ${g.track}` }}>
            <span style={{ flex: 1 }}>서비스 개선 알림 (선택 동의)</span>
            <input type="checkbox" role="switch" checked={news} onChange={(e) => setNews(e.target.checked)} style={{ width: 48, height: 28 }} />
          </label>
        </Group>
        <Group title="도움이 급할 때">
          {EMERGENCY_CONTACTS.map((c, i) => (
            <a key={c.tel} href={`tel:${c.tel}`} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52, textDecoration: "none", color: g.ink, borderTop: i ? `1px solid ${g.track}` : "none", fontSize: 15 }}>
              <span aria-hidden style={{ width: 36, height: 36, borderRadius: 18, background: g.redSoft, color: g.red, display: "grid", placeItems: "center" }}><PhoneIcon /></span>
              <span style={{ flex: 1 }}>{c.name}</span>
              <b style={{ color: g.red }}>전화</b>
            </a>
          ))}
        </Group>
        <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 8 }}>
          <button onClick={() => navigate("/guardian/login")} style={{ minHeight: 48, border: 0, background: "none", fontFamily: g.title, fontSize: 16, cursor: "pointer", color: g.ink }}>로그아웃</button>
          <button onClick={() => setConfirm(true)} style={{ minHeight: 48, border: 0, background: "none", fontFamily: g.title, fontSize: 16, cursor: "pointer", color: g.red }}>탈퇴하기</button>
        </div>
      </div>
      {confirm && (
        <Dialog
          title="정말 탈퇴할까요?"
          body="보호자 정보와 연결된 아이의 기록이 모두 지워지고 되돌릴 수 없어요."
          cancel="취소"
          confirm="탈퇴하기"
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            clearProfile();
            resetGuardianLink();
            navigate("/guardian/login");
          }}
        />
      )}
    </Phone>
  );
}

type Kind = "profile" | "region" | "household";
const EDIT: Record<Kind, string> = { profile: "프로필 수정", region: "지역 변경", household: "우리 집 정보 수정" };
const HEAD: Record<Kind, [string, string]> = {
  profile: ["어떻게 불러 드릴까요?", "앱 안에서만 쓰는 이름이에요. 실명은 받지 않아요."],
  region: ["사는 지역을 알려 주세요", "가까운 기관을 찾는 데만 써요. 동 단위까지만 받아요."],
  household: ["우리 집 정보를 알려 주세요", "받을 수 있는 지원만 골라 드리려고 물어요. 모르면 '모름'을 골라도 괜찮아요."],
};

// P6-1 프로필 수정 · P6-2 지역 변경 · P6-3 우리 집 정보 수정
export function SettingsEdit({ kind }: { kind: Kind }) {
  const navigate = useNavigate();
  const [p, setP] = useState<Profile>(loadProfile);
  const [title, sub] = HEAD[kind];
  return (
    <Phone style={{ minHeight: "100vh", display: "flex", flexDirection: "column", padding: "0 20px 32px", boxSizing: "border-box" }}>
      <div style={{ marginInline: -20 }}><BackBar to="/guardian/settings" title={EDIT[kind]} /></div>
      <h1 style={{ margin: "12px 0 8px", fontFamily: g.title, fontWeight: 400, fontSize: 24 }}>{title}</h1>
      <p style={{ margin: "0 0 20px", color: g.sub, fontSize: 15, lineHeight: "24px" }}>{sub}</p>
      {kind === "profile" && <NicknameForm nickname={p.nickname} relation={p.relation} onChange={(v) => setP({ ...p, ...v })} />}
      {kind === "region" && <RegionForm value={p} onChange={(v) => setP({ ...p, ...v })} />}
      {kind === "household" && <HouseholdForm value={p} onChange={(v) => setP({ ...p, ...v })} />}
      <div style={{ flex: 1, minHeight: 24 }} />
      <BottomButton disabled={kind === "profile" && !p.nickname.trim()} onClick={() => { saveProfile(p); navigate("/guardian/settings"); }}>저장</BottomButton>
    </Phone>
  );
}
