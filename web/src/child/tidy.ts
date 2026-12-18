export const CRUMPLE_PATHS = ["/tidy", "/tidy/crumple", "/tidy/toss"] as const;

/** 문지른 거리(px) 누적이 이 값을 넘으면 다음 단계로: 펼침 → 구겨짐 → 공. */
export const RUB_AT = [0, 360, 900] as const;
export const TAP_MOVE_PX = 10;

export const levelFor = (dist: number) => RUB_AT.filter((t) => dist >= t).length - 1;
export const levelOfPath = (path: string) => Math.max(0, CRUMPLE_PATHS.indexOf(path as (typeof CRUMPLE_PATHS)[number]));

/** 휴지통(무대 좌표). 가운데에서 ±(half+DROP_MARGIN) 안에 공 중심이나 손가락이 오면 털어낸다. */
export const BIN = { cx: 1224, cy: 597, half: 48 } as const;
export const DROP_MARGIN = 80; // 태블릿 손가락으로도 맞히게 넉넉히

export function inDropZone(x: number, y: number, margin = DROP_MARGIN) {
  const r = BIN.half + margin;
  return Math.abs(x - BIN.cx) <= r && Math.abs(y - BIN.cy) <= r;
}
