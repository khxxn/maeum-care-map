// 보호자 ↔ 아이 연결(mock). 서버가 없어서 같은 브라우저의 localStorage로 흉내 낸다.
// 저장하는 것: 보호자 연결 코드, 연결된 가상 자녀 id 목록. 아이 이름·원문은 저장하지 않는다.
// shortcut: 백엔드 연결 API가 생기면 이 파일만 교체.
const CODE_KEY = "maeum.guardianCode";
const KIDS_KEY = "maeum.linkedKids";
export const DEFAULT_CODE = "MAUM-4821";
const KID_CODES: Record<string, string> = { "MAEUM-0001": "jimin", "MAEUM-0002": "seojun" };
const ALL_KIDS = ["jimin", "seojun"];

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* 저장이 막힌 환경: 화면은 기본값으로만 동작 */
  }
};

export const getGuardianCode = () => read(CODE_KEY) ?? DEFAULT_CODE;
export function regenerateCode() {
  const code = `MAUM-${String(Math.floor(1000 + Math.random() * 9000))}`;
  write(CODE_KEY, code);
  return code;
}

/** 처음엔 시연을 위해 두 아이가 모두 연결돼 있다. 해제하면 목록에서 빠진다. */
export function linkedKids(): string[] {
  const raw = read(KIDS_KEY);
  if (raw === null) return [...ALL_KIDS];
  try {
    const ids = JSON.parse(raw);
    return Array.isArray(ids) ? ids.filter((i) => ALL_KIDS.includes(i)) : [...ALL_KIDS];
  } catch {
    return [...ALL_KIDS];
  }
}
export const unlinkKid = (id: string) => write(KIDS_KEY, JSON.stringify(linkedKids().filter((k) => k !== id)));

/** 아이 기기에서 입력한 코드가 보호자 코드·아이 코드와 맞는지. 맞으면 아이를 연결한다. */
export function isValidCode(raw: string) {
  const code = raw.trim().toUpperCase();
  return code === getGuardianCode().toUpperCase() || code in KID_CODES || code === "MAEUM-0003";
}
export function linkByCode(raw: string): string | null {
  if (!isValidCode(raw)) return null;
  const code = raw.trim().toUpperCase();
  const cur = linkedKids();
  const id = KID_CODES[code] ?? ALL_KIDS.find((k) => !cur.includes(k)) ?? null;
  if (id && !cur.includes(id)) write(KIDS_KEY, JSON.stringify([...cur, id]));
  return id;
}
export const resetGuardianLink = () => {
  write(CODE_KEY, null);
  write(KIDS_KEY, null);
};
