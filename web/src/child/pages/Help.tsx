import { useEffect } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { EMERGENCY_CONTACTS } from "../../shared/emergency";
import iconBack from "../assets/icon-back.svg";
import phone109 from "../assets/phone-109.svg";
import phone112 from "../assets/phone-112.svg";
import phone1388 from "../assets/phone-1388.svg";
import IconButton from "../components/IconButton";
import Stage from "../components/Stage";
import { isAutoHelp } from "../help";
import { resetSession } from "../session";
import { theme } from "../theme";

const { color } = theme;

const ROWS = [
  { tel: "1388", title: "청소년상담", sub: "고민이 있을 때 언제든", icon: phone1388, rot: -2 },
  { tel: "112", title: "아동학대 신고", sub: "누가 나를 아프게 할 때", icon: phone112, rot: 1 },
  { tel: "109", title: "자살예방상담", sub: "마음이 너무 힘들 때", icon: phone109, rot: -2 },
] as const;

/** K-16. 메뉴·링크로는 열 수 없고, 위험 신호가 잡혔을 때 자동 이동으로만 보인다. 보호자에게 알리지 않는다. */
export default function Help() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const auto = isAutoHelp(state);
  useEffect(() => {
    if (auto) resetSession(); // 도움 화면이 열린 뒤에 오늘 기록을 지운다
  }, [auto]);
  if (!auto) return <Navigate to="/shelf" replace />;

  const known = new Set(EMERGENCY_CONTACTS.map((c) => c.tel));
  return (
    <Stage>
      <div style={{ position: "absolute", left: 24, top: 22 }}>
        <IconButton label="뒤로" icon={iconBack} onClick={() => navigate("/shelf", { replace: true })} />
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 1200, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ width: 570 }}>
            <h1 style={{ margin: 0, fontSize: 48, lineHeight: "55.2px", color: color.yellow }}>지금 마음이 많이 힘들어 보여</h1>
            <p style={{ margin: "22px 0 0", fontSize: 18, lineHeight: "28px", color: color.cream, fontWeight: 400 }}>
              혼자 참지 않아도 돼. 옆에 있는 어른이나 선생님께 이 화면을 보여 줘. 지금 바로 전화할 수도 있어.
            </p>
          </div>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, width: 582, display: "grid", gap: 15 }}>
            {ROWS.filter((r) => known.has(r.tel)).map((r) => (
              <li key={r.tel}>
                <a
                  href={`tel:${r.tel}`}
                  aria-label={`${r.title} ${r.tel}번에 전화하기`}
                  style={{ display: "flex", alignItems: "center", gap: 18, height: 100, boxSizing: "border-box", padding: "0 24px 0 26px", borderRadius: 14, background: color.note, color: color.ink, textDecoration: "none", transform: `rotate(${r.rot}deg)`, filter: "drop-shadow(0 6px 9px #24181038)" }}
                >
                  <span style={{ fontSize: 35.2, lineHeight: "35.2px", fontWeight: 700, color: color.warn }}>{r.tel}</span>
                  <span>
                    <span style={{ display: "block", fontSize: 20.8, fontWeight: 700 }}>{r.title}</span>
                    <span style={{ display: "block", fontSize: 15.2, color: color.noteSub }}>{r.sub}</span>
                  </span>
                  <span style={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
                    <img src={r.icon} alt="" width={30} height={30} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Stage>
  );
}
