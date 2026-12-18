import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import prevIcon from "../assets/book-prev.svg";
import nextIcon from "../assets/book-next.svg";
import shelfIcon from "../assets/book-shelf.svg";
import crayon from "../assets/sticker-crayon.svg";
import flower from "../assets/sticker-flower.svg";
import heart from "../assets/sticker-heart.svg";
import rainbow from "../assets/sticker-rainbow.svg";
import sparkle from "../assets/sticker-sparkle.svg";
import InsetImg from "../components/InsetImg";
import MockArt from "../components/MockArt";
import Stage from "../components/Stage";
import { bookById, dateLabel, entriesFor, spreadsOf, type Entry } from "../mockDiaries";
import { session } from "../session";
import { theme } from "../theme";

const { color } = theme;
const serif = theme.font.serif;
const TILE_ROT = [-2, 1.5, -1];
const PAL_A = [["#e6b65a", "#4a3a30"], ["#4e3c34", "#fff9f0"], ["#f4ecda", "#4a3a30"]];
const PAL_B = [["#eba9b9", "#4a3a30"], ["#f1d36c", "#4a3a30"], ["#8fc09c", "#4a3a30"]];

/** 오늘 막 쓴 장(메모리). 털어낸 날은 그림을 지웠으니 먹구름 그림 + "털어냄" 표시만. */
function todayEntry(): Entry | null {
  if (!session.tidied) return null;
  const thrown = session.tidied === "thrown";
  return {
    date: dateLabel(new Date()),
    mood: session.mood ?? "오늘",
    art: thrown ? "ball" : session.drawing ? "drawing" : "scribble",
    drawing: session.drawing ?? undefined,
    caption: thrown ? `${session.cloud} 먹구름, 털어냄` : "오늘의 그림",
    stamp: thrown ? "thrown" : session.tidied === "kept" ? "kept" : undefined,
    chip: session.tidied === "later" ? "미뤄 둔 종이" : undefined,
  };
}

function Tiles({ mood, left }: { mood: string; left: number }) {
  const pal = mood === "심심해" ? PAL_A : PAL_B;
  return (
    <div style={{ position: "absolute", left, top: 47.33, display: "flex", gap: 6.412 }}>
      {[...mood.replace(/\s/g, "")].map((ch, i) => (
        <span
          key={i}
          style={{ width: 62, height: 65, borderRadius: 7.695, display: "grid", placeItems: "center", background: pal[i % 3][0], color: pal[i % 3][1], fontFamily: theme.font.regular, fontWeight: 700, fontSize: 43.605, transform: `rotate(${TILE_ROT[i % 3]}deg)` }}
        >
          {ch}
        </span>
      ))}
    </div>
  );
}

function Sticker({ src, box, left, top, inset, bleed }: { src: string; box: number; left: number; top: number; inset: string; bleed: string }) {
  return (
    <div aria-hidden style={{ position: "absolute", left, top, width: box, height: box, overflow: "hidden" }}>
      <InsetImg src={src} inset={inset} bleed={bleed} />
    </div>
  );
}

function Page({ entry, side }: { entry?: Entry; side: "left" | "right" }) {
  const shade = side === "left" ? "inset -22px 0 24px #4a3a302e" : "inset 22px 0 24px #4a3a302e";
  if (!entry) {
    return <div style={{ position: "relative", background: color.pageFar, boxShadow: shade }} aria-hidden />;
  }
  const stampColor = entry.stamp === "kept" ? color.stampKeep : color.stampThrow;
  const left = side === "left";
  return (
    <article aria-label={`${entry.date} ${entry.mood}`} style={{ position: "relative", background: entry.tint ? color.pageTint : color.page, boxShadow: shade, overflow: "hidden" }}>
      <Tiles mood={entry.mood} left={left ? 43.37 : 387.88} />
      <figure style={{ position: "absolute", left: left ? 104.6 : 53.2, top: 156.4, width: 409, margin: 0, boxSizing: "border-box", padding: "21.802px 21.802px 0", background: color.surface, transform: `rotate(${left ? 0.8 : 1.6}deg)`, filter: "drop-shadow(0 6px 9px #24181038)" }}>
        <div style={{ position: "relative", width: 365, height: 365, background: color.imageBg, overflow: "hidden" }}>
          <MockArt art={entry.art} drawing={entry.drawing} />
        </div>
        {entry.stamp && (
          <div style={{ position: "absolute", left: 230.5, top: 232.4, transform: `rotate(${entry.stamp === "kept" ? -4 : 3}deg)`, border: `3px solid ${stampColor}`, borderRadius: 8, padding: "2.565px 19.237px 5.13px", opacity: 0.85, color: stampColor, fontFamily: theme.font.regular, fontWeight: 700, fontSize: 30.78 }}>
            {entry.stamp === "kept" ? "간직함" : "털어냄"}
          </div>
        )}
        <figcaption style={{ padding: "14.107px 10.26px 15.39px", textAlign: "center", fontFamily: serif, fontSize: 24.367, lineHeight: "31.678px", color: color.ink, textWrap: "balance" }}>{entry.caption}</figcaption>
        {entry.chip && (
          <div style={{ padding: "0 0 17.955px 14.107px" }}>
            <span style={{ display: "inline-block", background: color.yellow, borderRadius: 999, padding: "7.695px 19.237px 10.26px", fontFamily: theme.font.regular, fontWeight: 700, fontSize: 17.314, color: color.ink }}>{entry.chip}</span>
          </div>
        )}
      </figure>
      {left ? (
        entry.tint ? (
          <>
            <Sticker src={heart} box={97} left={498.53} top={128.41} inset="18.95% 15.62% 14% 15.62%" bleed="-4.48% -4.36% -4.47% -4.36%" />
            <Sticker src={flower} box={72} left={33.64} top={636.69} inset="14.98% 14% 14.98% 17.82%" bleed="-4.28% -4.4%" />
          </>
        ) : (
          <>
            <Sticker src={rainbow} box={97} left={498.53} top={128.41} inset="38% 14% 26% 14%" bleed="-41.67% -20.83%" />
            <Sticker src={sparkle} box={72} left={33.64} top={636.69} inset="6%" bleed="-3.41%" />
          </>
        )
      ) : (
        <>
          <Sticker src={heart} box={80} left={39.77} top={127.92} inset="18.95% 15.62% 14% 15.62%" bleed="-4.48% -4.36% -4.47% -4.36%" />
          <img aria-hidden src={crayon} alt="" style={{ position: "absolute", left: 76.17 - 23, top: 672.52 - 7.67, width: 46, height: 15.34, maxWidth: "none", transform: "rotate(-35deg)" }} />
        </>
      )}
      <p style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", top: 754.97, margin: 0, fontFamily: serif, fontSize: 23.085, color: color.noteSub, whiteSpace: "nowrap" }}>{entry.date}</p>
    </article>
  );
}

const nav = (left: number) => ({
  position: "absolute" as const,
  left,
  top: 426,
  width: 48,
  height: 48,
  borderRadius: 24,
  border: 0,
  background: color.bookBtn,
  display: "grid",
  placeItems: "center",
  cursor: "pointer",
  padding: 0,
});

/** K-03 일기책·마지막 쪽(/diary/:id) · K-22 앞 쪽(/diary/:id/front?s=n). 안에는 날짜·기분 이름·그림만 있다. */
export default function Diary() {
  const { bookId } = useParams();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const book = bookById(bookId);
  if (!book) return <Navigate to="/shelf" replace />;

  const spreads = spreadsOf(entriesFor(book, book.month === 12 ? todayEntry() : null));
  const last = spreads.length - 1;
  const front = pathname.endsWith("/front");
  if (front && last === 0) return <Navigate to={`/diary/${book.id}`} replace />;
  const s = front ? Math.min(Math.max(Number(params.get("s") ?? last - 1) || 0, 0), last - 1) : last;
  const to = (i: number) => (i === last ? `/diary/${book.id}` : `/diary/${book.id}/front?s=${i}`);
  const [leftEntry, rightEntry] = spreads[s];

  return (
    <Stage>
      <div style={{ position: "absolute", left: 78.5, top: 22.5, width: 1283, height: 855, borderRadius: 12, background: `linear-gradient(180deg, ${color.woodFrom}, ${color.woodTo})`, filter: "drop-shadow(0 24px 25px #140c0866)" }}>
        <div aria-hidden style={{ position: "absolute", left: 636.5, top: 0, width: 10, height: 855, background: "linear-gradient(90deg, #3c1e0c59, #3c1e0c99, #3c1e0c59)" }} />
        <div role="group" aria-label={`${book.month}월 일기책`} style={{ position: "absolute", left: 14, top: 14, width: 1255, height: 827, display: "grid", gridTemplateColumns: "627.25px 627.25px", borderRadius: 6, overflow: "hidden", background: color.page }}>
          <Page entry={leftEntry} side="left" />
          <Page entry={rightEntry} side="right" />
          <div aria-hidden style={{ position: "absolute", left: 626.5, top: 0, width: 2, height: 827, background: color.pageEdge }} />
        </div>
      </div>
      <button aria-label="책장으로" onClick={() => navigate("/shelf")} style={{ ...nav(14), top: 14, background: color.bookBtnTop }}>
        <img src={shelfIcon} alt="" width={22} height={22} />
      </button>
      {s > 0 && (
        <button aria-label="앞 장" onClick={() => navigate(to(s - 1))} style={nav(15)}>
          <img src={prevIcon} alt="" width={26} height={26} />
        </button>
      )}
      {s < last && (
        <button aria-label="다음 장" onClick={() => navigate(to(s + 1))} style={nav(1377)}>
          <img src={nextIcon} alt="" width={26} height={26} />
        </button>
      )}
    </Stage>
  );
}
