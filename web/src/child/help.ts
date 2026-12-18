import type { NavigateFunction } from "react-router-dom";
import { resetSession } from "./session";

// K-16은 메뉴·링크로 열 수 없다. 위험 신호가 잡힐 때만 이 함수로 자동 이동한다.
// 보호자에게 알리는 호출은 하지 않는다.
export function goHelp(navigate: NavigateFunction) {
  resetSession();
  navigate("/help", { replace: true, state: { auto: true } });
}

export const isAutoHelp = (state: unknown) =>
  typeof state === "object" && state !== null && (state as { auto?: unknown }).auto === true;
