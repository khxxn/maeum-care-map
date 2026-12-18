import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { guardianSummary } from "../shared/api";
import { KIDS, applySummary } from "./data";
import Detail from "./Detail";
import Home from "./Home";
import Login from "./Login";
import MapPage from "./MapPage";
import Links from "./Links";
import Onboarding from "./Onboarding";
import Place from "./Place";
import Settings, { SettingsEdit } from "./Settings";

// 보호자 앱(Figma Page 1). 구현한 화면: P0·P2-1·P3-1~3·P5·P5-1. 온보딩·설정·연결 관리는 이후.
export const GUARDIAN_ROUTES = [
  { ids: ["P0"], path: "login" },
  { ids: ["P2-1", "P2-2"], path: "home" },
  { ids: ["P3-1", "P3-2", "P3-3"], path: "child/:kidId" },
  { ids: ["P5"], path: "child/:kidId/map" },
  { ids: ["P5-1"], path: "place/:placeId" },
  { ids: ["P1-1", "P1-2", "P1-3", "P1-4", "P1-5"], path: "onboarding/:step" },
  { ids: ["P4", "P4-1"], path: "links" },
  { ids: ["P6", "P6-4"], path: "settings" },
  { ids: ["P6-1"], path: "settings/profile" },
  { ids: ["P6-2"], path: "settings/region" },
  { ids: ["P6-3"], path: "settings/household" },
] as const;

export default function GuardianRoutes() {
  const [, setLoaded] = useState(0);
  useEffect(() => {
    // 아이 앱 기록을 반영한다. 서버가 없거나 실패하면 mock 그대로 보인다
    for (const k of KIDS) {
      guardianSummary(k.id)
        .then((s) => {
          applySummary(k.id, s);
          setLoaded((n) => n + 1);
        })
        .catch(() => {});
    }
  }, []);
  return (
    <Routes>
      <Route index element={<Navigate to="login" replace />} />
      <Route path="login" element={<Login />} />
      <Route path="home" element={<Home />} />
      <Route path="child/:kidId" element={<Detail />} />
      <Route path="child/:kidId/map" element={<MapPage />} />
      <Route path="place/:placeId" element={<Place />} />
      <Route path="onboarding/:step" element={<Onboarding />} />
      <Route path="links" element={<Links />} />
      <Route path="settings" element={<Settings />} />
      <Route path="settings/profile" element={<SettingsEdit kind="profile" />} />
      <Route path="settings/region" element={<SettingsEdit kind="region" />} />
      <Route path="settings/household" element={<SettingsEdit kind="household" />} />
      <Route path="*" element={<Navigate to="/guardian/home" replace />} />
    </Routes>
  );
}
