import { BrowserRouter, Route, Routes } from "react-router-dom";
import ChildRoutes from "./child/routes";
import GuardianMap from "./guardian/GuardianMap";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/guardian/*" element={<GuardianMap />} />
        <Route path="/*" element={<ChildRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}
