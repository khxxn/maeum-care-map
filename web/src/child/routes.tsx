import { Navigate, Route, Routes } from "react-router-dom";
import ChildDiary from "./ChildDiary";
import Placeholder from "./components/Placeholder";
import Draw from "./pages/Draw";
import Help from "./pages/Help";
import Login from "./pages/Login";
import Shelf from "./pages/Shelf";
import Talk from "./pages/Talk";
import Tidy from "./pages/Tidy";

// 흐름도(Figma 22:73) 기준. 상태 프레임(K-01b 마우스 올림, K-05b 기분 고름, K-08a 듣는 중, K-23 빈 캔버스)은
// 별도 라우트 없이 같은 페이지의 상태로 처리한다. K-14는 없다.
export const SCREENS = [
  { id: "K-17", path: "/welcome", title: "처음 안내" },
  { id: "K-03", path: "/diary/:bookId", title: "일기책 · 마지막 쪽" },
  { id: "K-22", path: "/diary/:bookId/front", title: "일기책 · 앞 쪽" },
  { id: "K-05", path: "/write/mood", title: "기분 고르기" },
] as const;

export default function ChildRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/shelf" element={<Shelf />} />
      <Route path="/shelf/:bookId" element={<Shelf />} />
      <Route path="/menu" element={<Shelf menuOpen />} />
      <Route path="/write/draw" element={<Draw />} />
      <Route path="/write/talk" element={<Talk />} />
      <Route path="/tidy/*" element={<Tidy />} />
      {/* 도움 화면은 위험 신호 자동 이동으로만 열린다. SCREENS·메뉴에 넣지 않는다. */}
      <Route path="/help" element={<Help />} />
      {SCREENS.map((s) => (
        <Route key={s.id} path={s.path} element={<Placeholder id={s.id} title={s.title} />} />
      ))}
      <Route path="/dev/diary" element={<ChildDiary />} />
    </Routes>
  );
}
