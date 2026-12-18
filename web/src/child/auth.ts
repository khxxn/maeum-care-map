import { isValidCode, linkByCode } from "../shared/link";

// shortcut: 백엔드에 코드 확인 API가 아직 없어 가상 코드로 mock. API가 생기면 이 함수만 교체.
// 시연 코드(MAEUM-0001~3)와 보호자 앱에 보이는 연결 코드(shared/link.ts)를 모두 받는다.
export async function checkCode(code: string): Promise<boolean> {
  return isValidCode(code);
}

/** 로그인 코드로 정해진 시연 자녀 id(MAEUM-0003은 없음). 보호자 연결 코드면 아직 안 이어진 자녀를 잇는다. */
export const kidIdFor = (code: string): string | null => linkByCode(code);
