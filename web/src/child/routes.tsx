import { Navigate, Route, Routes } from "react-router-dom";
import ChildDiary from "./ChildDiary";
import Diary from "./pages/Diary";
import Draw from "./pages/Draw";
import Help from "./pages/Help";
import Login from "./pages/Login";
import Mood from "./pages/Mood";
import Shelf from "./pages/Shelf";
import Talk from "./pages/Talk";
import Tidy from "./pages/Tidy";
import Welcome from "./pages/Welcome";

// 흐름도(Figma 22:73) 기준. 상태 프레임(K-01b 마우스 올림, K-05b 기분 고름, K-08a 듣는 중, K-23 빈 캔버스)은
// 별도 라우트 없이 같은 페이지의 상태로 처리한다. K-14는 없다.
export const ROUTES = [
  { ids: ["K-00"], path: "/login" },
  { ids: ["K-01", "K-01b"], path: "/shelf" },
  { ids: ["K-02"], path: "/shelf/:bookId" },
  { ids: ["K-15"], path: "/menu" },
  { ids: ["K-17"], path: "/welcome" },
  { ids: ["K-05", "K-05b"], path: "/write/mood" },
  { ids: ["K-06", "K-23"], path: "/write/draw" },
  { ids: ["K-07", "K-08a", "K-08", "K-09"], path: "/write/talk" },
  { ids: ["K-10", "K-11", "K-18", "K-19", "K-20", "K-12", "K-13", "K-21"], path: "/tidy/*" },
  { ids: ["K-03"], path: "/diary/:bookId" },
  { ids: ["K-22"], path: "/diary/:bookId/front" },
  // 도움 화면은 위험 신호 자동 이동으로만 열린다. 메뉴·링크에 넣지 않는다.
  { ids: ["K-16"], path: "/help" },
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
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/write/mood" element={<Mood />} />
      <Route path="/diary/:bookId" element={<Diary />} />
      <Route path="/diary/:bookId/front" element={<Diary />} />
      <Route path="/dev/diary" element={<ChildDiary />} />
    </Routes>
  );
}
