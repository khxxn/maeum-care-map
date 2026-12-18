import { Link } from "react-router-dom";
import { theme } from "../theme";

/** 위 막대 메뉴. 메뉴(K-15)로 가는 링크 하나. 도움 화면(K-16)으로는 연결하지 않는다. */
export default function TopBar({ title }: { title: string }) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 64,
        padding: "0 24px",
        color: theme.color.surface,
        fontFamily: theme.font.regular,
        fontSize: theme.font.size.body,
      }}
    >
      <span>{title}</span>
      <Link
        to="/menu"
        aria-label="메뉴"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          minWidth: theme.touchMin,
          minHeight: theme.touchMin,
          color: "inherit",
          textDecoration: "none",
          fontSize: 28,
        }}
      >
        ☰
      </Link>
    </header>
  );
}
