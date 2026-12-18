import keepCloud from "../assets/keep-cloud.svg";
import keepPaper from "../assets/keep-paper.svg";
import laterCloud from "../assets/later-cloud.svg";
import laterPaper from "../assets/later-paper.svg";
import { theme } from "../theme";

/** K-20·12·13의 간직용 종이(217×265). */
export function KeepPaper({ name }: { name: string }) {
  return (
    <div aria-hidden style={{ position: "relative", width: 217, height: 265, flexShrink: 0, filter: "drop-shadow(0 16px 24px #24181059)" }}>
      <img src={keepPaper} alt="" style={{ position: "absolute", left: 0.1, top: 0.1, width: 216.797, height: 264.797 }} />
      <img src={keepCloud} alt="" style={{ position: "absolute", left: 58.9, top: 81.3, width: 99.188, height: 51.188 }} />
      <p style={{ position: "absolute", left: 46.49, top: 159.68, margin: 0, fontFamily: theme.font.sans, fontWeight: 700, fontSize: 19.2, letterSpacing: -0.192, color: theme.color.ink, whiteSpace: "nowrap" }}>
        {name} 먹구름
      </p>
    </div>
  );
}

/** K-21 끼워 둔 종이: 작게, 살짝 기울여서. */
export function LaterPaper({ name }: { name: string }) {
  return (
    <div aria-hidden style={{ position: "relative", width: 217, height: 265, flexShrink: 0 }}>
      <div style={{ position: "absolute", left: 39.22, top: 51.97, width: 138.473, height: 160.942, display: "grid", placeItems: "center" }}>
        <div style={{ position: "relative", width: 119.35, height: 145.75, opacity: 0.8, transform: "rotate(-8deg)", filter: "drop-shadow(0 8.8px 13.2px #24181059)" }}>
          <img src={laterPaper} alt="" style={{ position: "absolute", left: 0.06, top: 0.06, width: 119.238, height: 145.638 }} />
          <img src={laterCloud} alt="" style={{ position: "absolute", left: 32.39, top: 44.72, width: 54.553, height: 28.153 }} />
          <p style={{ position: "absolute", left: 25.57, top: 87.82, margin: 0, fontFamily: theme.font.sans, fontWeight: 700, fontSize: 10.56, letterSpacing: -0.1056, color: theme.color.ink, whiteSpace: "nowrap" }}>
            {name} 먹구름
          </p>
        </div>
      </div>
    </div>
  );
}
