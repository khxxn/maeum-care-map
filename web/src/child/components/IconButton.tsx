import { glass } from "../glass";

/** 52px 동그란 유리 아이콘 버튼. */
export default function IconButton({ label, icon, onClick }: { label: string; icon: string; onClick: () => void }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      style={{ ...glass, boxShadow: "none", width: 52, height: 52, borderRadius: 26, display: "grid", placeItems: "center", cursor: "pointer", padding: 0 }}
    >
      <img src={icon} alt="" width={24} height={24} />
    </button>
  );
}
