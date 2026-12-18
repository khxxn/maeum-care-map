import { BrowserRouter, Route, Routes } from "react-router-dom";
import ChildRoutes from "./child/routes";
import GuardianRoutes from "./guardian/routes";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/guardian/*" element={<GuardianRoutes />} />
        <Route path="/*" element={<ChildRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}
