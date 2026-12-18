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
  },
  font: {
    regular: "'Gaegu', 'Noto Sans KR', sans-serif",
    size: { body: 20.8, button: 21.6 },
    lineHeight: 30,
  },
  radius: { bubble: "22px 22px 22px 8px", input: 12, pill: 999 },
  space: { bubbleX: 20, bubbleY: 14, gap: 16 },
  touchMin: 48, // 아이 화면 터치 영역 최소 px
  screen: { width: 1440, height: 900 },
} as const;

export const screenBackground = `radial-gradient(ellipse 173px 72px at 50% 38%, ${theme.color.bgFrom} 0%, ${theme.color.bgMid} 55%, ${theme.color.bgTo} 100%)`;
