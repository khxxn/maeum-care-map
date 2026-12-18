// Figma K-00 (node 3:3)에서 뽑은 토큰. 아이 앱 전체에서 재사용한다.
export const theme = {
  color: {
    bgFrom: "#8a7464",
    bgMid: "#6f5c50",
    bgTo: "#54443a",
    surface: "#fffdf8",
    ink: "#4a3a30",
    input: "#faf3ea",
    inputBorder: "#c7b2a1",
    primary: "#e0776a",
    primaryShadow: "#d2685b",
    onPrimary: "#ffffff",
    // 책장 화면(K-01~02) 유리 패널·메모 카드
    glass: "#ffffff21",
    glassBorder: "#ffffff4d",
    cream: "#fff9f0",
    creamDim: "#fff9f0bd",
    note: "#f6efe1",
    noteSub: "#7c6a5d",
    outline: "#4a3a3073",
    // 그리기·이야기·정리 화면
    yellow: "#fff1bf",
    warn: "#c9544a",
    dashed: "#fffaf073",
    overlay: "#140c0880",
    divider: "#ffffff4d",
    // 일기책 안쪽(K-03·K-22)
    woodFrom: "#b27c50",
    woodTo: "#9a5f34",
    page: "#f6efe1",
    pageTint: "#f7e7e3",
    pageFar: "#f5eedf",
    pageEdge: "#7c6a5d73",
    imageBg: "#f3eee6",
    stampKeep: "#4e8a6a",
    stampThrow: "#d2685b",
    bookBtn: "#24181066",
    bookBtnTop: "#2418106b",
  },
  shadow: { glass: "0 6px 18px #24181038" },
  font: {
    regular: "'Gaegu', 'Noto Sans KR', sans-serif",
    serif: "'Gowun Batang', serif",
    sans: "'Inter', 'Noto Sans KR', sans-serif",
    size: { body: 20.8, button: 21.6 },
    lineHeight: 30,
  },
  radius: { bubble: "22px 22px 22px 8px", input: 12, pill: 999 },
  space: { bubbleX: 20, bubbleY: 14, gap: 16 },
  touchMin: 48, // 아이 화면 터치 영역 최소 px
  screen: { width: 1440, height: 900 },
} as const;

export const screenBackground = `radial-gradient(ellipse 1728px 720px at 50% 38%, ${theme.color.bgFrom} 0%, ${theme.color.bgMid} 55%, ${theme.color.bgTo} 100%)`;
