import type { NavigateFunction } from "react-router-dom";

// K-16은 메뉴·링크로 열 수 없다. 위험 신호가 잡힐 때만 이 함수로 자동 이동한다.
// 보호자에게 알리는 호출은 하지 않는다. 세션 정리는 도움 화면이 열린 뒤 Help가 한다
// (여기서 먼저 지우면 Talk의 "그림 없음 → 그리기로" 이동이 /help 이동을 덮어쓴다).
export function goHelp(navigate: NavigateFunction) {
  navigate("/help", { replace: true, state: { auto: true } });
}

export const isAutoHelp = (state: unknown) =>
  typeof state === "object" && state !== null && (state as { auto?: unknown }).auto === true;
