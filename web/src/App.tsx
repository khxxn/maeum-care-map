import { useState } from "react";
import ChildDiary from "./child/ChildDiary";
import GuardianMap from "./guardian/GuardianMap";

type View = "child" | "guardian";

export default function App() {
  const [view, setView] = useState<View>("child");
  return (
    <main style={{ fontFamily: "sans-serif", padding: 16 }}>
      <nav style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={() => setView("child")}>아동</button>
        <button onClick={() => setView("guardian")}>보호자</button>
      </nav>
      {view === "child" ? <ChildDiary /> : <GuardianMap />}
    </main>
  );
}
