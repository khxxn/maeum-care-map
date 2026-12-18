import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, Phone } from "./ui";
import { g } from "./theme";

const field = { display: "block", width: "100%", boxSizing: "border-box", height: 48, marginTop: 8, padding: "0 16px", border: `1px solid ${g.line}`, borderRadius: 14, background: "#f2f4f6", fontFamily: g.body, fontSize: 15, color: g.ink } as const;

// P0 로그인. MVP는 가상 계정이라 입력만 있으면 통과한다(실제 인증은 이후 단계).
export default function GuardianLogin() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const navigate = useNavigate();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim() && pw) navigate("/guardian/home");
  };
  return (
    <Phone>
      <form onSubmit={submit} style={{ minHeight: "100vh", boxSizing: "border-box", padding: "112px 20px 40px", display: "flex", flexDirection: "column" }}>
        <div aria-hidden style={{ width: 72, height: 64, borderRadius: 20, background: g.blue, color: "#fff", fontFamily: g.title, fontSize: 18, display: "grid", placeItems: "center" }}>마음</div>
        <h1 style={{ margin: "24px 0 0", fontFamily: g.title, fontWeight: 400, fontSize: 28 }}>마음일기 AI 돌봄맵</h1>
        <p style={{ margin: "12px 0 24px", color: g.sub, fontSize: 15, lineHeight: "24px" }}>아이가 말하지 못한 마음을 알아채고,<br />알맞은 곳에 이어 드려요.</p>
        <Card>
          <label style={{ fontWeight: 700, fontSize: 14 }}>
            이메일
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="example@mail.com" autoComplete="email" style={field} />
          </label>
          <label style={{ display: "block", marginTop: 16, fontWeight: 700, fontSize: 14 }}>
            비밀번호
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="비밀번호 입력" autoComplete="current-password" style={field} />
          </label>
        </Card>
        <div style={{ flex: 1 }} />
        <button type="submit" style={{ height: 52, border: 0, borderRadius: 16, background: g.blue, color: "#fff", fontFamily: g.title, fontSize: 17, cursor: "pointer" }}>로그인</button>
        <Link to="/guardian/onboarding/1" style={{ margin: "12px 0 0", minHeight: 48, display: "grid", placeItems: "center", fontFamily: g.title, fontSize: 17, color: g.blueText, textDecoration: "none" }}>처음이에요 · 회원가입</Link>
      </form>
    </Phone>
  );
}
