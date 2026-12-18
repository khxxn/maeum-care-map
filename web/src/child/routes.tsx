import { Navigate, Route, Routes } from "react-router-dom";
import ChildDiary from "./ChildDiary";
import Placeholder from "./components/Placeholder";
import Login from "./pages/Login";

// 흐름도(Figma 22:73) 기준. 상태 프레임(K-01b 마우스 올림, K-05b 기분 고름, K-08a 듣는 중, K-23 빈 캔버스)은
// 별도 라우트 없이 같은 페이지의 상태로 처리한다. K-14는 없다.
export const SCREENS = [
  { id: "K-17", path: "/welcome", title: "처음 안내" },
  { id: "K-01", path: "/shelf", title: "책장" },
  { id: "K-02", path: "/shelf/:bookId", title: "책 꺼냄" },
  { id: "K-03", path: "/diary/:bookId", title: "일기책 · 마지막 쪽" },
  { id: "K-22", path: "/diary/:bookId/front", title: "일기책 · 앞 쪽" },
  { id: "K-05", path: "/write/mood", title: "기분 고르기" },
  { id: "K-06", path: "/write/draw", title: "그리기" },
  { id: "K-07", path: "/write/talk", title: "포근이 이야기" },
  { id: "K-09", path: "/write/done", title: "이야기 끝" },
  { id: "K-10", path: "/tidy", title: "종이 펼침" },
  { id: "K-11", path: "/tidy/crumple", title: "종이 구기는 중" },
  { id: "K-18", path: "/tidy/toss", title: "종이 공" },
  { id: "K-19", path: "/tidy/gone", title: "털어냄" },
  { id: "K-20", path: "/tidy/keep", title: "간직하기" },
  { id: "K-12", path: "/tidy/kept", title: "간직 완료" },
  { id: "K-13", path: "/tidy/later", title: "미루기" },
  { id: "K-21", path: "/tidy/later-done", title: "미루기 완료" },
  { id: "K-15", path: "/menu", title: "메뉴" },
  // 자동 이동 전용. 메뉴·상단 바에서 링크하지 않는다.
  { id: "K-16", path: "/help", title: "도움이 필요할 때" },
] as const;

export default function ChildRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      {SCREENS.map((s) => (
        <Route key={s.id} path={s.path} element={<Placeholder id={s.id} title={s.title} />} />
      ))}
      <Route path="/dev/diary" element={<ChildDiary />} />
    </Routes>
  );
}
