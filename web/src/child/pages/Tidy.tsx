import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ball from "../assets/ball.svg";
import crumple0 from "../assets/crumple-0.svg";
import crumple1 from "../assets/crumple-1.svg";
import crumple10 from "../assets/crumple-10.svg";
import crumple2 from "../assets/crumple-2.svg";
import crumple3 from "../assets/crumple-3.svg";
import crumple4 from "../assets/crumple-4.svg";
import crumple5 from "../assets/crumple-5.svg";
import crumple6 from "../assets/crumple-6.svg";
import crumple7 from "../assets/crumple-7.svg";
import crumple8 from "../assets/crumple-8.svg";
import crumple9 from "../assets/crumple-9.svg";
import gem from "../assets/gem.svg";
import paper from "../assets/paper.svg";
import paperCloud from "../assets/paper-cloud.svg";
import star from "../assets/star.svg";
import trash from "../assets/trash.svg";
import trashHot from "../assets/trash-hot.svg";
import Button from "../components/Button";
import { KeepPaper, LaterPaper } from "../components/CloudPaper";
import Header from "../components/Header";
import InsetImg from "../components/InsetImg";
import PogeunArt from "../components/PogeunArt";
import Stage, { useStageScale } from "../components/Stage";
import { BOOKS } from "../mockDiaries";
import { glassPill } from "../glass";
import { saveTidied, session } from "../session";
import { BIN, CRUMPLE_PATHS, RUB_AT, SHAKE_GAP_MS, SHAKE_MS2, SHAKE_PX, TAP_MOVE_PX, THROW_DX, inDropZone, levelFor, levelOfPath, shakeForce } from "../tidy";
import { theme } from "../theme";

const { color } = theme;
const heading: CSSProperties = { margin: 0, fontSize: 32, lineHeight: "40px", color: color.cream };
const lastBook = `/diary/${BOOKS[BOOKS.length - 1].id}`;
// iPad Safari는 흔들기 센서를 쓰려면 터치 순간에 허락을 받아야 한다. 다른 기기에는 이 함수가 없다
const askMotion = () => {
  const req = (window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> } | undefined)?.requestPermission;
  if (req) req().catch(() => {});
};
const reduceMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const FOLDS: [string, string, string][] = [
  [crumple1, "36.01% 31.06% 35.56% 46.67%", "-0.73% -1.12%"],
  [crumple2, "39.19% 40.95% 47.42% 50.91%", "-1.56% -3.07%"],
  [crumple3, "52.89% 43.31% 46.75% 45.25%", "-57.14% -2.18%"],
  [crumple4, "35.62% 40.45% 47.88% 49.04%", "-1.26% -2.38%"],
  [crumple5, "43.14% 41% 43% 52.83%", "-1.5% -4.05%"],
  [crumple6, "48.84% 37.28% 40.25% 41.53%", "-1.91% -1.18%"],
  [crumple7, "33.61% 35.66% 46.71% 33.08%", "-1.06% -0.8%"],
  [crumple8, "45.07% 39.82% 29.27% 31.59%", "-0.81% -0.87%"],
  [crumple9, "45.53% 51.22% 40.09% 42.11%", "-1.45% -3.75%"],
];

function Bin() {
  return (
    <div aria-hidden style={{ position: "absolute", left: 1056, top: 445, width: 96, height: 96, boxSizing: "border-box", borderRadius: 48, background: color.glass, border: `2px dashed ${color.dashed}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, color: color.creamDim, fontSize: 15.2, fontWeight: 400 }}>
      <img src={trash} alt="" width={44} height={44} />
      휴지통
    </div>
  );
}

// 아이가 그린 그림을 종이 위에 얹는다. multiply로 흰 바탕은 사라지고 주름 그림자가 선 위로 비친다.
function Drawing({ src, style }: { src: string; style: CSSProperties }) {
  return <img src={src} alt="" draggable={false} style={{ position: "absolute", objectFit: "contain", mixBlendMode: "multiply", pointerEvents: "none", transition: "all .25s ease", ...style }} />;
}

function PaperArt({ level, name, drawing }: { level: 0 | 1; name: string; drawing: string | null }) {
  const flat = level === 0;
  return (
    <div style={{ position: "absolute", left: flat ? 44.5 : 67.54, top: flat ? 37.5 : 65.14, width: flat ? 271 : 224.93, height: flat ? 325.188 : 269.906, filter: `drop-shadow(0 ${flat ? 16 : 13.28}px ${flat ? 24 : 19.92}px #24181059)`, transition: "all .25s ease" }}>
      {flat ? (
        <>
          <InsetImg src={paper} inset="4.17% 5%" bleed="-0.34% -0.42%" />
          {drawing ? <Drawing src={drawing} style={{ inset: "10% 12% 47% 12%", width: "76%", height: "43%" }} /> : <InsetImg src={paperCloud} inset="26.64% 32% 56.25% 27.5%" bleed="-1.83% -0.93%" />}
          <p style={{ position: "absolute", inset: "55.42% 27.36% 35.67% 26.88%", margin: 0, textAlign: "center", fontWeight: 700, fontSize: 23.034, color: color.ink, whiteSpace: "nowrap" }}>{name} 먹구름</p>
        </>
      ) : (
        <>
          <InsetImg src={crumple0} inset="15.61% 14.36% 18.28% 10.48%" bleed="-0.47% -0.5%" />
          {FOLDS.map(([src, inset, bleed]) => (
            <InsetImg key={src} src={src} inset={inset} bleed={bleed} />
          ))}
          {drawing ? (
            <Drawing src={drawing} style={{ left: "20%", top: "22%", width: "58%", height: "34%", opacity: 0.8, transform: "rotate(-7deg) skew(6deg, -3deg) scale(0.92)" }} />
          ) : (
            <InsetImg src={crumple10} inset="26.64% 32% 56.25% 27.5%" bleed="-1.83% -0.93%" opacity={0.32} />
          )}
          <p style={{ position: "absolute", inset: "55.42% 27.33% 35.69% 26.88%", margin: 0, textAlign: "center", fontWeight: 700, fontSize: 19.118, color: color.ink, opacity: 0.32, whiteSpace: "nowrap" }}>{name} 먹구름</p>
        </>
      )}
    </div>
  );
}

/** 마음 정리하기: K-10 펼침 → K-11 구김 → K-18 공 → K-19 털어냄, K-20/12 간직, K-13/21 미루기. 주소(/tidy/*)가 화면을 정한다. */
export default function Tidy() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const name = session.cloud;
  const rub = useRef({ dist: Number(RUB_AT[levelOfPath(pathname)]), last: null as { x: number; y: number } | null, moved: 0 });
  const [drag, setDrag] = useState<{ dx: number; dy: number } | null>(null);
  const [thrown, setThrown] = useState(false);
  const ballRef = useRef<HTMLButtonElement>(null);
  const start = useRef({ x: 0, y: 0 });
  const scale = useStageScale(); // 화면 px ÷ 배율 = 무대 px

  useEffect(() => {
    if (pathname === "/tidy/gone") saveTidied("thrown");
    else if (pathname === "/tidy/kept") saveTidied("kept");
    else if (pathname === "/tidy/later-done") saveTidied("later");
  }, [pathname]);

  useEffect(() => {
    rub.current.dist = Math.max(rub.current.dist, RUB_AT[levelOfPath(pathname)]);
  }, [pathname]);

  // 태블릿을 흔들어도 구겨진다(문지르기와 같은 거리에 더함). HTTPS·센서 없는 기기에선 이벤트가 안 와서 아무 일 없음
  useEffect(() => {
    const lv = levelOfPath(pathname);
    if (pathname !== CRUMPLE_PATHS[0] && pathname !== CRUMPLE_PATHS[1]) return;
    let last = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      if (shakeForce(e) < SHAKE_MS2 || e.timeStamp - last < SHAKE_GAP_MS) return;
      last = e.timeStamp;
      rub.current.dist += SHAKE_PX;
      const next = levelFor(rub.current.dist);
      if (next > lv) navigate(CRUMPLE_PATHS[next], { replace: true });
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [pathname, navigate]);

  const goLevel = (level: number) => {
    rub.current.dist = Math.max(rub.current.dist, RUB_AT[level]);
    navigate(CRUMPLE_PATHS[level], { replace: true });
  };
  const crumpleMore = () => goLevel(Math.min(levelOfPath(pathname) + 1, 2));
  const restart = () => {
    rub.current.dist = RUB_AT[1];
    navigate(CRUMPLE_PATHS[1], { replace: true });
  };

  // 종이를 손가락·마우스로 문질러 구긴다(Pointer 이벤트). 가만히 톡 치거나 Enter를 눌러도 한 단계 구겨진다.
  const rubDown = (e: RPointerEvent<HTMLButtonElement>) => {
    askMotion();
    e.currentTarget.setPointerCapture(e.pointerId);
    rub.current.last = { x: e.clientX, y: e.clientY };
    rub.current.moved = 0;
  };
  const rubMove = (e: RPointerEvent<HTMLButtonElement>) => {
    const r = rub.current;
    if (!r.last) return;
    const d = Math.hypot(e.clientX - r.last.x, e.clientY - r.last.y) / scale;
    r.last = { x: e.clientX, y: e.clientY };
    r.moved += d;
    r.dist += d;
    const lv = levelFor(r.dist);
    if (lv > levelOfPath(pathname)) navigate(CRUMPLE_PATHS[lv], { replace: true });
  };
  const rubUp = () => {
    if (rub.current.last && rub.current.moved < TAP_MOVE_PX) crumpleMore();
    rub.current.last = null;
  };
  const onPaperKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      crumpleMore();
    }
  };

  // 공 던지기
  const throwBall = () => {
    if (thrown) return;
    if (reduceMotion()) return navigate("/tidy/gone", { replace: true });
    setThrown(true);
    window.setTimeout(() => navigate("/tidy/gone", { replace: true }), 520);
  };
  const ballCenter = () => {
    const r = ballRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  };
  const dragDown = (e: RPointerEvent<HTMLButtonElement>) => {
    if (thrown) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setDrag({ dx: 0, dy: 0 });
  };
  const dragMove = (e: RPointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    setDrag({ dx: (e.clientX - start.current.x) / scale, dy: (e.clientY - start.current.y) / scale });
  };
  const dragUp = (e: RPointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const dx = Math.max(drag.dx, (e.clientX - start.current.x) / scale);
    const c = ballCenter();
    const main = ballRef.current?.offsetParent?.getBoundingClientRect();
    setDrag(null);
    if (!c || !main) return;
    // 화면 좌표 → 무대(1440×900) 좌표. 공 중심이나 손가락 중 하나만 휴지통 근처면 된다
    const hit = (x: number, y: number) => inDropZone((x - main.left) / scale + 120, (y - main.top) / scale + 104);
    if (dx >= THROW_DX || hit(c.x, c.y) || hit(e.clientX, e.clientY)) throwBall();
  };
  const onBallKey = (e: KeyboardEvent) => {
    if (e.key === "Enter") throwBall();
  };

  const body = (() => {
    switch (pathname) {
      case "/tidy/gone":
        return (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 81, width: 1200, paddingLeft: 39, boxSizing: "border-box" }}>
              <div aria-hidden style={{ position: "relative", width: 306, height: 218, flexShrink: 0 }}>
                <div style={{ position: "absolute", left: 34, top: 23 }}>
                  <PogeunArt width={240} />
                </div>
                <img src={gem} alt="" style={{ position: "absolute", left: 215.79, top: 2.79, width: 87.42, height: 87.42 }} />
                <img src={star} alt="" style={{ position: "absolute", left: 3.4, top: 151.4, width: 61.2, height: 58.48 }} />
              </div>
              <div style={{ width: 449 }}>
                <h1 style={{ margin: 0, fontSize: 48, lineHeight: "55.2px", color: color.cream }}>
                  버렸어!
                  <br />
                  오늘도 잘 털어냈어
                </h1>
                <p style={{ margin: "12px 0 0", fontSize: 18, fontWeight: 400, color: color.cream }}>그림이랑 글은 지웠어. 일기책에는 털어낸 날로 한 장 남겨 둘게.</p>
                <div style={{ paddingTop: 22 }}>
                  <Button onClick={() => navigate(lastBook)} style={{ minWidth: 0, padding: "10px 24px" }}>
                    일기책 보러 가기
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
      case "/tidy/keep":
      case "/tidy/kept":
      case "/tidy/later":
      case "/tidy/later-done": {
        const copy = {
          "/tidy/keep": ["좋았던 오늘, 일기책에 붙여 두자.", "일기책에 붙일게", "/tidy/kept", "그냥 구겨 볼래"],
          "/tidy/kept": ["오늘 한 장, 일기책에 꼭 붙여 뒀어.", "일기책 보러 가기", lastBook, ""],
          "/tidy/later": ["오늘은 버리기 어려워? 괜찮아. 접어서 넣어 두자.", "일기책에 끼워 둘게", "/tidy/later-done", "다시 구겨 볼래"],
          "/tidy/later-done": ["일기책에 끼워 뒀어. 내일 다시 꺼내 볼 수 있어.", "일기책 보러 가기", lastBook, ""],
        }[pathname];
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: 104, bottom: 40, display: "flex", justifyContent: "center" }}>
            <div style={{ width: 1200, display: "flex", alignItems: "center", gap: 124, paddingLeft: 85, boxSizing: "border-box" }}>
              {pathname === "/tidy/later-done" ? <LaterPaper name={name} /> : <KeepPaper name={name} />}
              <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}>
                <p style={{ ...heading, whiteSpace: "nowrap" }}>{copy[0]}</p>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <Button onClick={() => navigate(copy[2])} style={{ minWidth: 0, padding: "10px 24px" }}>
                    {copy[1]}
                  </Button>
                  {copy[3] && (
                    <button onClick={restart} style={{ background: "none", border: 0, color: color.cream, fontFamily: theme.font.regular, fontWeight: 700, fontSize: 19.2, minHeight: 58, padding: "10px 12px", cursor: "pointer" }}>
                      {copy[3]}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      }
      case "/tidy/toss":
        return (
          <div style={{ position: "absolute", left: 120, top: 104, width: 1200, height: 770 }}>
            <h1 style={heading}>이제 휴지통으로 던져 봐</h1>
            <button
              ref={ballRef}
              aria-label="구겨진 종이. 끌어서 휴지통에 놓거나, 엔터를 누르면 휴지통에 버려요"
              onPointerDown={dragDown}
              onPointerMove={dragMove}
              onPointerUp={dragUp}
              onPointerCancel={() => {
                // 태블릿 브라우저가 터치를 가로채도 이미 휴지통 쪽으로 끌었으면 던진 걸로
                if (drag && drag.dx >= THROW_DX) throwBall();
                setDrag(null);
              }}
              onKeyDown={onBallKey}
              style={{
                position: "absolute", left: 525, top: 231, width: 150, height: 181, padding: 0, border: 0, background: "none", cursor: drag ? "grabbing" : "grab", touchAction: "none",
                transform: thrown ? `translate(${BIN.cx - 720}px, ${BIN.cy - 425.5}px) rotate(200deg) scale(0.25, 0.2)` : `translate(${drag?.dx ?? 0}px, ${drag?.dy ?? 0}px)`,
                transition: thrown ? "transform .5s cubic-bezier(.5,0,.8,.6)" : drag ? "none" : "transform .25s ease",
                opacity: thrown ? 0.2 : 1,
              }}
            >
              <img src={ball} alt="" draggable={false} style={{ position: "absolute", left: 7.25 - 0.1771 * 135.5, top: 9.3 - 0.0984 * 162.594, width: 183.5, height: 210.594, maxWidth: "none", pointerEvents: "none" }} />
              {session.drawing && <Drawing src={session.drawing} style={{ left: 38, top: 52, width: 78, height: 62, opacity: 0.6, transform: "rotate(24deg) skew(-12deg, 8deg)" }} />}
            </button>
            <div aria-label="휴지통" style={{ position: "absolute", left: 1053.12, top: 442.12, width: 101.76, height: 101.76, boxSizing: "border-box", borderRadius: 50.88, background: color.yellow, border: `2.12px solid ${color.yellow}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2.12, color: color.yellow, fontSize: 16.112, fontWeight: 400, transform: thrown ? "rotate(-8deg) scale(1.08)" : "none", transition: "transform .2s ease .3s" }}>
              <img src={trashHot} alt="" width={46.64} height={46.64} />
              휴지통
            </div>
          </div>
        );
      default:
        return (
          <div style={{ position: "absolute", left: 120, top: 104, width: 1200, height: 770 }}>
            <h1 style={heading}>{pathname === "/tidy/crumple" ? "조금만 더 구겨 봐" : "손가락으로 문지르거나 태블릿을 흔들어서 구겨 봐"}</h1>
            <button
              aria-label={`${session.drawing ? "오늘 그린 그림" : `${name} 먹구름`} 종이. 엔터를 누를 때마다 구겨져요`}
              onPointerDown={rubDown}
              onPointerMove={rubMove}
              onPointerUp={rubUp}
              onPointerCancel={() => (rub.current.last = null)}
              onKeyDown={onPaperKey}
              style={{ position: "absolute", left: 420, top: 121, width: 360, height: 400, borderRadius: 24, border: 0, background: "none", padding: 0, cursor: "pointer", touchAction: "none" }}
            >
              <PaperArt level={pathname === "/tidy/crumple" ? 1 : 0} name={name} drawing={session.drawing} />
            </button>
            <Bin />
            <div style={{ position: "absolute", left: 426, top: 595, display: "flex", gap: 12 }}>
              <button onClick={() => navigate("/tidy/keep")} style={glassPill}>
                일기책에 간직할래
              </button>
              <button onClick={() => navigate("/tidy/later")} style={glassPill}>
                내일로 미룰래
              </button>
            </div>
          </div>
        );
    }
  })();

  const sub = pathname === "/tidy/keep" || pathname === "/tidy/kept" ? "일기책에 간직하기" : pathname.includes("later") ? "접어서 넣어 두기" : "구겨서 털어내기";
  const showHeader = pathname !== "/tidy/gone";

  return (
    <Stage>
      {showHeader && (
        <div style={{ position: "absolute", left: 120, top: 22 }}>
          <Header title={`${name} 먹구름`} sub={sub} />
        </div>
      )}
      {body}
    </Stage>
  );
}
