// shortcut: 백엔드에 코드 확인 API가 아직 없어 가상 코드로 mock. API가 생기면 이 함수만 교체.
const MOCK_CODES = ["MAEUM-0001", "MAEUM-0002", "MAEUM-0003"]; // 가상 가구용 시연 코드

export async function checkCode(code: string): Promise<boolean> {
  return MOCK_CODES.includes(code.trim().toUpperCase());
}
