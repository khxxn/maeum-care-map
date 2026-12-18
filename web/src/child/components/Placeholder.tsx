import PogeunBubble from "./PogeunBubble";
import Screen from "./Screen";
import TopBar from "./TopBar";

export default function Placeholder({ id, title }: { id: string; title: string }) {
  return (
    <Screen>
      <TopBar title={title} />
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <PogeunBubble lines={[`${id} ${title} — 준비 중이야.`]} />
      </div>
    </Screen>
  );
}
