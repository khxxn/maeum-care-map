export const CRUMPLE_PATHS = ["/tidy", "/tidy/crumple", "/tidy/toss"] as const;

/** 문지른 거리(px) 누적이 이 값을 넘으면 다음 단계로: 펼침 → 구겨짐 → 공. */
export const RUB_AT = [0, 360, 900] as const;
export const TAP_MOVE_PX = 10;

export const levelFor = (dist: number) => RUB_AT.filter((t) => dist >= t).length - 1;
/** 태블릿 흔들기: 중력 뺀 가속도가 SHAKE_MS2를 넘으면 한 번 흔든 것. 한 번에 SHAKE_PX만큼 문지른 셈(2번 구김, 3번 공). */
export const SHAKE_MS2 = 8; // 태블릿은 무거워 세게 못 흔든다
export const SHAKE_PX = 320;
export const SHAKE_GAP_MS = 300; // 한 번 흔들 때 여러 이벤트가 오므로 이 간격 안은 한 번으로 친다
export function shakeForce(e: { acceleration?: { x: number | null; y: number | null; z: number | null } | null; accelerationIncludingGravity?: { x: number | null; y: number | null; z: number | null } | null }) {
  // 기기마다 한쪽 값이 비거나 0으로만 와서 둘 중 큰 값을 쓴다
  const a = e.acceleration;
  const g = e.accelerationIncludingGravity;
  const lin = a ? Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) : 0;
  const grav = g && g.x !== null ? Math.abs(Math.hypot(g.x ?? 0, g.y ?? 0, g.z ?? 0) - 9.8) : 0;
  return Math.max(lin, grav);
}

export const levelOfPath = (path: string) => Math.max(0, CRUMPLE_PATHS.indexOf(path as (typeof CRUMPLE_PATHS)[number]));

/** 휴지통(무대 좌표). 가운데에서 ±(half+DROP_MARGIN) 안에 공 중심이나 손가락이 오면 털어낸다. */
export const BIN = { cx: 1224, cy: 597, half: 48 } as const;
export const DROP_MARGIN = 80; // 태블릿 손가락으로도 맞히게 넉넉히
/** 휴지통 근처가 아니어도 오른쪽(휴지통 쪽)으로 이만큼(무대 px) 끌었다 놓으면 던진 걸로 친다. 공→휴지통은 약 500px */
export const THROW_DX = 180;

export function inDropZone(x: number, y: number, margin = DROP_MARGIN) {
  const r = BIN.half + margin;
  return Math.abs(x - BIN.cx) <= r && Math.abs(y - BIN.cy) <= r;
}
