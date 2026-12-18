import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import iconBook from "../assets/icon-book.svg";
import iconChevron from "../assets/icon-chevron.svg";
import iconMenu from "../assets/icon-menu.svg";
import iconPlus from "../assets/icon-plus.svg";
import iconShelf from "../assets/icon-shelf.svg";
import iconIntro from "../assets/menu-intro.svg";
import iconMenuShelf from "../assets/menu-shelf.svg";
import iconX from "../assets/icon-x.svg";
import shelf from "../assets/shelf.png";
import shelfMenu from "../assets/shelf-menu.png";
import shelfHover from "../assets/shelf-hover.png";
import shelfOpen from "../assets/shelf-open.png";
import Button from "../components/Button";
import Screen from "../components/Screen";
import Shelf3D from "../components/Shelf3D";
import { BOOKS, bookById, totalPages } from "../mockDiaries";
import { theme } from "../theme";

const { color } = theme;

const glass: CSSProperties = {
  background: color.glass,
  border: `1px solid ${color.glassBorder}`,
  backdropFilter: "blur(18px)",
  boxShadow: theme.shadow.glass,
  color: color.cream,
  fontFamily: theme.font.regular,
  fontWeight: 700,
};

function RoundIcon({ label, icon, onClick }: { label: string; icon: string; onClick: () => void }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      style={{
        ...glass,
        boxShadow: "none",
        width: 52,
        height: 52,
        borderRadius: 26,
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
        padding: 0,
      }}
    >
      <img src={icon} alt="" width={24} height={24} />
    </button>
  );
}

function Abs({ style, children }: { style: CSSProperties; children: ReactNode }) {
  return <div style={{ position: "absolute", ...style }}>{children}</div>;
}

/** K-01 책장 · K-01b 책 위에 마우스 · K-02 책 꺼냄(+메모 카드). 상태만 다르고 한 화면이다. */
export default function Shelf({ menuOpen = false }: { menuOpen?: boolean }) {
  const navigate = useNavigate();
  const { bookId } = useParams();
  const [hoverId, setHoverId] = useState<string | null>(null);
  const open = bookById(bookId);
  const hovered = bookById(hoverId ?? undefined);

  // 렌더 이미지는 12월 꺼냄(K-02)과 2월 올림(K-01b)만 있다. 그 밖의 책은 기본 책장 + 라벨로 보여 준다.
  const image = menuOpen ? shelfMenu : open?.month === 12 ? shelfOpen : hovered?.month === 2 && !open ? shelfHover : shelf;
  // 3D 책장이 기본. WebGL·모델이 안 되면 위 렌더 이미지로 폴백한다.
  const [fallback, setFallback] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && navigate("/shelf");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, navigate]);

  return (
    <Screen>
      <div style={{ position: "relative", width: theme.screen.width, height: theme.screen.height, margin: "0 auto" }}>
        {fallback ? (
          <img src={image} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Shelf3D
            books={BOOKS}
            pickedId={open?.id ?? null}
            opening={opening}
            onPick={(id) => navigate(`/shelf/${id}`)}
            onBackdrop={() => navigate("/shelf")}
            onHover={setHoverId}
            onOpened={(id) => navigate(`/diary/${id}`)}
            onFail={() => setFallback(true)}
          />
        )}

        <header
          style={{
            ...glass,
            position: "absolute",
            left: 120,
            top: 32,
            width: 1200,
            minHeight: 66,
            boxSizing: "border-box",
            padding: "7px 8px",
            borderRadius: 40,
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
          }}
        >
          <RoundIcon label="이번 달 책 펼치기" icon={iconBook} onClick={() => navigate(`/shelf/${BOOKS[BOOKS.length - 1].id}`)} />
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 23.2 }}>마음 책장</div>
            <div style={{ fontSize: 16, fontWeight: 400, color: color.creamDim }}>
              {BOOKS.length}권 · {totalPages()}장
            </div>
          </div>
          <div style={{ justifySelf: "end" }}>
            <RoundIcon label="메뉴" icon={iconMenu} onClick={() => navigate("/menu")} />
          </div>
        </header>

        <Abs style={{ left: 0, top: 106, width: "100%", display: "flex", justifyContent: "center" }}>
          <div style={{ ...glass, height: 44, padding: "0 18px", borderRadius: theme.radius.pill, display: "flex", alignItems: "center", gap: 8, boxSizing: "border-box" }}>
            <img src={iconShelf} alt="" width={20} height={20} />
            <span style={{ fontSize: 16.8 }}>내 일기책</span>
            <span style={{ fontSize: 15.2, color: color.creamDim }}>2026</span>
            <img src={iconChevron} alt="" width={18} height={18} />
          </div>
        </Abs>

        {BOOKS.map((b) => (
          <button
            key={b.id}
            aria-label={`${b.month}월 일기책 꺼내기, ${b.pages}장`}
            onMouseEnter={() => setHoverId(b.id)}
            onMouseLeave={() => setHoverId(null)}
            onFocus={() => setHoverId(b.id)}
            onBlur={() => setHoverId(null)}
            onClick={() => navigate(`/shelf/${b.id}`)}
            style={{
              position: "absolute",
              left: b.rect.x,
              top: b.rect.y,
              width: Math.max(b.rect.w, theme.touchMin),
              height: b.rect.h,
              background: "transparent",
              border: 0,
              padding: 0,
              cursor: "pointer",
              // 3D일 땐 화면 읽기·키보드용으로만 남긴다(마우스는 3D가 받음).
              ...(fallback ? {} : { opacity: 0, pointerEvents: "none" as const }),
            }}
          />
        ))}

        {hovered && !open && (
          <Abs style={{ left: 0, top: 752, width: "100%", display: "flex", justifyContent: "center", pointerEvents: "none" }}>
            <div style={{ ...glass, padding: "10px 20px", borderRadius: theme.radius.pill, fontSize: 17.6 }}>
              {hovered.month}월 일기책 · {hovered.pages}장
            </div>
          </Abs>
        )}

        {open && !opening && (
          <Abs style={{ left: 1013, top: 440, width: 366, transform: "rotate(1.5deg)", animation: "shelfNote 420ms cubic-bezier(.22,1,.36,1) 120ms both" }}>
            <style>{"@keyframes shelfNote{from{opacity:0;transform:translateY(14px) rotate(1.5deg)}to{opacity:1;transform:rotate(1.5deg)}}"}</style>
            <section
              style={{
                background: color.note,
                borderRadius: 18,
                padding: "30px 30px 33px",
                boxSizing: "border-box",
                filter: "drop-shadow(0 6px 9px #24181038)",
                fontFamily: theme.font.regular,
                color: color.ink,
              }}
            >
              <p style={{ margin: 0, fontSize: 15.2, color: color.noteSub }}>{open.pages ? `${open.pages}장이 모였어` : "아직 한 장도 없어"}</p>
              <h1 style={{ margin: "8px 0 0", fontSize: 32, lineHeight: "40px" }}>{open.month}월의 마음일기</h1>
              <p style={{ margin: "6px 0 0", fontSize: 22, fontWeight: 700 }}>{open.pages ? "펼쳐 볼까?" : "그래도 펼쳐 볼까?"}</p>
              <div style={{ display: "flex", gap: 6, alignItems: "center", paddingTop: 16 }}>
                <Button style={{ minWidth: 0, padding: "10px 28px" }} onClick={() => (fallback ? navigate(`/diary/${open.id}`) : setOpening(true))}>
                  펼치기
                </Button>
                <Button
                  style={{ minWidth: 0, padding: "10px 24px", background: "transparent", boxShadow: "none", border: `1px solid ${color.outline}`, color: color.ink, fontSize: 19.2 }}
                  onClick={() => navigate("/shelf")}
                >
                  책장에 두기
                </Button>
              </div>
            </section>
          </Abs>
        )}

        <nav
          style={{
            ...glass,
            position: "absolute",
            left: 609.5,
            top: 814,
            width: 221,
            height: 70,
            borderRadius: 35,
            display: "grid",
            placeItems: "center",
          }}
        >
          <button
            onClick={() => navigate("/write/mood")}
            style={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, width: "100%", height: "100%", justifyContent: "center", fontSize: 17.6 }}
          >
            <img src={iconPlus} alt="" width={20} height={20} />
            오늘 한 장 쓰기
          </button>
        </nav>

        {menuOpen && (
          <div style={{ position: "absolute", inset: 0, background: color.overlay }}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label="메뉴"
              style={{ position: "absolute", left: 500, top: 479, width: 440, boxSizing: "border-box", padding: "32px 32px 33px", borderRadius: 28, background: color.note, color: color.ink, fontFamily: theme.font.regular }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 44 }}>
                <h2 style={{ margin: 0, fontSize: 20 }}>메뉴</h2>
                <button aria-label="닫기" autoFocus onClick={() => navigate("/shelf")} style={{ width: 44, height: 44, borderRadius: 22, border: 0, background: "#4a3a301a", display: "grid", placeItems: "center", cursor: "pointer", padding: 0 }}>
                  <img src={iconX} alt="" width={22} height={22} />
                </button>
              </div>
              <ul style={{ listStyle: "none", margin: 0, padding: "8px 0 0", height: 240, boxSizing: "border-box" }}>
                {[
                  { label: "책장", icon: iconMenuShelf, to: "/shelf" },
                  { label: "처음 안내 다시 보기", icon: iconIntro, to: "/welcome" },
                ].map((m) => (
                  <li key={m.to}>
                    <button onClick={() => navigate(m.to)} style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 58, padding: "0 4px", border: 0, borderRadius: 10, background: "none", cursor: "pointer", fontFamily: theme.font.regular, fontWeight: 700, fontSize: 19.2, color: color.ink }}>
                      <img src={m.icon} alt="" width={22} height={22} />
                      {m.label}
                    </button>
                  </li>
                ))}
              </ul>
              <p style={{ margin: "14px 0 0", padding: "8px 0", border: `1px dashed #4a3a304d`, borderRadius: 6, textAlign: "center", fontSize: 13.6, color: color.noteSub }}>
                시연용 가상 데이터로 움직여요. 실제 아이 기록은 없어요.
              </p>
            </div>
          </div>
        )}
      </div>
    </Screen>
  );
}
