import { Navigate, Route, Routes } from "react-router-dom";
import Detail from "./Detail";
import Home from "./Home";
import Login from "./Login";
import MapPage from "./MapPage";
import Place from "./Place";

// 보호자 앱(Figma Page 1). 구현한 화면: P0·P2-1·P3-1~3·P5·P5-1. 온보딩·설정·연결 관리는 이후.
export const GUARDIAN_ROUTES = [
  { ids: ["P0"], path: "login" },
  { ids: ["P2-1", "P2-2"], path: "home" },
  { ids: ["P3-1", "P3-2", "P3-3"], path: "child/:kidId" },
  { ids: ["P5"], path: "child/:kidId/map" },
  { ids: ["P5-1"], path: "place/:placeId" },
] as const;

export default function GuardianRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="login" replace />} />
      <Route path="login" element={<Login />} />
      <Route path="home" element={<Home />} />
      <Route path="child/:kidId" element={<Detail />} />
      <Route path="child/:kidId/map" element={<MapPage />} />
      <Route path="place/:placeId" element={<Place />} />
      <Route path="*" element={<Navigate to="/guardian/home" replace />} />
    </Routes>
  );
}
