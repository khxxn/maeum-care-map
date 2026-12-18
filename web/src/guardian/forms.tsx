import type { CSSProperties, ReactNode } from "react";
import { g } from "./theme";
import { Card, Lock } from "./ui";
import { HOUSE_TYPES, INCOMES, CARDS, REGIONS, type Profile } from "./profile";

export function Chips({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ marginTop: 20 }}>
      <div style={{ fontFamily: g.title, fontSize: 16, marginBottom: 12 }}>{label}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {options.map((o) => (
          <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)} style={{ minHeight: 48, padding: "0 18px", borderRadius: 14, border: `1px solid ${value === o ? g.blue : g.line}`, background: value === o ? g.blue : "#fff", color: value === o ? "#fff" : g.ink, fontFamily: g.body, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

const selectStyle: CSSProperties = { display: "block", width: "100%", boxSizing: "border-box", height: 48, margin: "8px 0 16px", padding: "0 16px", border: `1px solid ${g.line}`, borderRadius: 14, background: g.bg, fontFamily: g.body, fontSize: 15, color: g.ink };

export function RegionForm({ value, onChange }: { value: Pick<Profile, "sido" | "sigungu" | "dong">; onChange: (v: Pick<Profile, "sido" | "sigungu" | "dong">) => void }) {
  const sigungus = Object.keys(REGIONS[value.sido] ?? {});
  const dongs = REGIONS[value.sido]?.[value.sigungu] ?? [];
  return (
    <>
      <Card>
        <label style={{ fontWeight: 700, fontSize: 14 }}>
          시도
          <select value={value.sido} onChange={(e) => { const sido = e.target.value; const sg = Object.keys(REGIONS[sido])[0]; onChange({ sido, sigungu: sg, dong: REGIONS[sido][sg][0] }); }} style={selectStyle}>
            {Object.keys(REGIONS).map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label style={{ fontWeight: 700, fontSize: 14 }}>
          시군구
          <select value={value.sigungu} onChange={(e) => onChange({ ...value, sigungu: e.target.value, dong: REGIONS[value.sido][e.target.value][0] })} style={selectStyle}>
            {sigungus.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label style={{ fontWeight: 700, fontSize: 14 }}>
          행정동
          <select value={value.dong} onChange={(e) => onChange({ ...value, dong: e.target.value })} style={{ ...selectStyle, marginBottom: 0 }}>
            {dongs.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </Card>
      <Note>정확한 주소는 받지 않아요.</Note>
    </>
  );
}

export function HouseholdForm({ value, onChange }: { value: Pick<Profile, "houseType" | "income" | "card">; onChange: (v: Pick<Profile, "houseType" | "income" | "card">) => void }) {
  return (
    <>
      <Card style={{ paddingTop: 4 }}>
        <Chips label="가구 유형" options={HOUSE_TYPES} value={value.houseType} onChange={(houseType) => onChange({ ...value, houseType })} />
        <Chips label="소득 구간" options={INCOMES} value={value.income} onChange={(income) => onChange({ ...value, income })} />
        <Chips label="아동급식카드" options={CARDS} value={value.card} onChange={(card) => onChange({ ...value, card })} />
      </Card>
      <Note>이 정보는 기관 자격 확인에만 써요.</Note>
    </>
  );
}

export const Note = ({ children }: { children: ReactNode }) => (
  <div style={{ display: "flex", gap: 12, alignItems: "center", background: g.greenSoft, borderRadius: 16, padding: "12px 16px", marginTop: 16, fontSize: 13 }}>
    <span style={{ color: g.green, display: "flex" }}><Lock /></span>
    {children}
  </div>
);

export function NicknameForm({ nickname, relation, onChange }: { nickname: string; relation: string; onChange: (v: { nickname: string; relation: string }) => void }) {
  return (
    <Card>
      <label style={{ fontWeight: 700, fontSize: 14 }}>
        별칭
        <input value={nickname} maxLength={20} onChange={(e) => onChange({ nickname: e.target.value, relation })} style={{ ...selectStyle, marginBottom: 0 }} />
      </label>
      <Chips label="자녀와의 관계" options={["엄마", "아빠", "할머니", "할아버지", "기타"]} value={relation} onChange={(r) => onChange({ nickname, relation: r })} />
    </Card>
  );
}

export function BottomButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ height: 52, border: 0, borderRadius: 16, background: g.blue, color: "#fff", fontFamily: g.title, fontSize: 17, cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.45 : 1 }}>
      {children}
    </button>
  );
}

export function Dialog({ title, body, cancel, confirm, onCancel, onConfirm }: { title: string; body: string; cancel: string; confirm: string; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} style={{ position: "fixed", inset: 0, background: "#19243a66", display: "grid", alignItems: "center", justifyItems: "center", padding: 20, zIndex: 10 }}>
      <div style={{ width: "100%", maxWidth: 350, background: "#fff", borderRadius: 24, padding: 20, boxSizing: "border-box" }}>
        <h2 style={{ margin: "4px 0 12px", fontFamily: g.title, fontWeight: 400, fontSize: 20 }}>{title}</h2>
        <p style={{ margin: "0 0 20px", fontSize: 15, lineHeight: "24px", color: g.sub }}>{body}</p>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onCancel} style={{ flex: 1, minHeight: 52, border: 0, borderRadius: 14, background: g.blueSoft, color: g.blueText, fontFamily: g.title, fontSize: 16, cursor: "pointer" }}>{cancel}</button>
          <button onClick={onConfirm} style={{ flex: 1, minHeight: 52, border: 0, borderRadius: 14, background: g.red, color: "#fff", fontFamily: g.title, fontSize: 16, cursor: "pointer" }}>{confirm}</button>
        </div>
      </div>
    </div>
  );
}
