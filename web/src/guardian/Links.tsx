import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getGuardianCode, linkedKids, regenerateCode, unlinkKid } from "../shared/link";
import { CopyButton } from "./CopyButton";
import { KIDS } from "./data";
import { Dialog } from "./forms";
import { g } from "./theme";
import { Avatar, BackBar, Card, Phone, PrivacyNote } from "./ui";

// P4 자녀 연결 관리 · P4-1 연결 해제 확인(대화상자)
export default function Links() {
  const navigate = useNavigate();
  const [ids, setIds] = useState(linkedKids);
  const [code, setCode] = useState(getGuardianCode);
  const [target, setTarget] = useState<string | null>(null);
  const kids = KIDS.filter((k) => ids.includes(k.id));
  const t = KIDS.find((k) => k.id === target);
  return (
    <Phone style={{ minHeight: "100vh", display: "flex", flexDirection: "column", paddingBottom: 24, boxSizing: "border-box" }}>
      <BackBar to="/guardian/settings" title="자녀 연결 관리" />
      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
        <Card style={{ textAlign: "center" }}>
          <div style={{ fontSize: 13, color: g.sub }}>내 연결 코드</div>
          <div style={{ margin: "12px 0 16px", fontFamily: g.title, fontSize: 36 }}>{code}</div>
          <CopyButton text={code} />
        </Card>
        <button onClick={() => setCode(regenerateCode())} style={{ minHeight: 48, border: 0, background: "none", color: g.blueText, fontFamily: g.title, fontSize: 16, cursor: "pointer" }}>코드 다시 만들기</button>
        <div style={{ color: g.sub, fontWeight: 700, fontSize: 14, paddingLeft: 4 }}>연결된 아이</div>
        <Card style={{ padding: "4px 20px" }}>
          {kids.length === 0 && <p style={{ color: g.sub, fontSize: 14 }}>연결된 아이가 없어요. 위 코드를 아이 기기에 입력해 주세요.</p>}
          {kids.map((k, i) => (
            <div key={k.id} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 72, borderTop: i ? `1px solid ${g.track}` : "none" }}>
              <Avatar name={k.name} tone={k.level === 1 ? "blue" : "green"} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: g.title, fontSize: 16 }}>{k.name}</div>
                <div style={{ fontSize: 13, color: g.sub }}>{k.grade}</div>
              </div>
              <button onClick={() => setTarget(k.id)} style={{ minHeight: 48, padding: "0 4px", border: 0, background: "none", color: g.red, fontFamily: g.title, fontSize: 15, cursor: "pointer" }}>연결 해제</button>
            </div>
          ))}
        </Card>
        <div style={{ flex: 1 }} />
        <PrivacyNote>학년을 바꾸면 기관 추천에 바로 반영돼요.</PrivacyNote>
      </div>
      {t && (
        <Dialog
          title={`${t.name}이와 연결을 끊을까요?`}
          body={`연결을 끊으면 ${t.name}이의 기록이 더 이상 보이지 않아요. 다시 연결하려면 새 코드가 필요해요.`}
          cancel="취소"
          confirm="연결 끊기"
          onCancel={() => setTarget(null)}
          onConfirm={() => {
            unlinkKid(t.id);
            setCode(regenerateCode()); // 끊은 뒤엔 새 코드가 필요하다
            const left = ids.filter((i) => i !== t.id);
            setIds(left);
            setTarget(null);
            if (left.length === 0) navigate("/guardian/home");
          }}
        />
      )}
    </Phone>
  );
}
