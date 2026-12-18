// 보호자 프로필(이 기기 localStorage). 별칭·지역(동 단위)·가구 정보만. 실명·정확한 주소·아이 정보는 받지 않는다.
export type Profile = {
  nickname: string;
  relation: string;
  sido: string;
  sigungu: string;
  dong: string;
  houseType: string;
  income: string;
  card: string;
};
const KEY = "maeum.guardianProfile";
export const DEFAULT_PROFILE: Profile = { nickname: "지민·서준 엄마", relation: "엄마", sido: "서울특별시", sigungu: "중구", dong: "필동", houseType: "한부모", income: "모름", card: "있어요" };

export function loadProfile(): Profile {
  try {
    return { ...DEFAULT_PROFILE, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return DEFAULT_PROFILE;
  }
}
export function saveProfile(p: Partial<Profile>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...loadProfile(), ...p }));
  } catch {
    /* 저장이 막힌 환경 */
  }
}
export const clearProfile = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
};

export const REGIONS: Record<string, Record<string, string[]>> = {
  서울특별시: { 중구: ["필동", "명동", "충무로동"], 용산구: ["한남동", "이태원동"] },
};
export const HOUSE_TYPES = ["양부모", "한부모", "조손", "기타", "모름"];
export const INCOMES = ["기초생활수급", "차상위", "중위소득 50% 이하", "해당 없음", "모름"];
export const CARDS = ["있어요", "없어요", "모름"];
export const RELATIONS = ["엄마", "아빠", "할머니", "할아버지", "기타"];
