// 처음 안내(K-17)를 이 기기에서 봤다는 표시 하나만 저장한다. 이름·원문·코드는 저장하지 않는다.
const KEY = "maeum.welcomeSeen";

export function hasSeenWelcome(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function markWelcomeSeen() {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    // 저장이 막혀도 안내는 다시 보일 뿐이라 그냥 둔다.
  }
}
