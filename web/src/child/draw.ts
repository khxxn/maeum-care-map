export type Tool = "crayon" | "marker" | "eraser";
export type Pt = { x: number; y: number };
export type Stroke = { tool: Tool; color: string; size: number; pts: Pt[] };

export const COLORS = [
  "#333333", "#7a5236", "#c2502a", "#e04a4a", "#f08ba0", "#eaa743",
  "#ebd048", "#7bb661", "#2f7d4f", "#5ba4d9", "#2e5aa8", "#7d5ba6",
];
export const SIZES = [
  { label: "가늘게", px: 6, dot: 8 },
  { label: "보통", px: 14, dot: 14 },
  { label: "굵게", px: 26, dot: 23 },
] as const;

export const MAX_UPLOAD_PX = 768;

/** 긴 변이 max를 넘으면 비율을 지켜 줄인다. */
export function fitWithin(w: number, h: number, max = MAX_UPLOAD_PX) {
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

export function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = s.size;
  ctx.strokeStyle = s.tool === "eraser" ? "#ffffff" : s.color;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.globalAlpha = s.tool === "crayon" ? 0.85 : 1;
  const [first, ...rest] = s.pts;
  if (!first) return ctx.restore();
  if (rest.length === 0) {
    ctx.beginPath();
    ctx.arc(first.x, first.y, s.size / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(first.x, first.y);
    for (const p of rest) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintAll(ctx: CanvasRenderingContext2D, w: number, h: number, strokes: Stroke[]) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  for (const s of strokes) drawStroke(ctx, s);
}

/** 캔버스를 768px 이하 PNG data URL로 만든다. */
export function exportPng(canvas: HTMLCanvasElement): string {
  const { w, h } = fitWithin(canvas.width, canvas.height);
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const ctx = out.getContext("2d");
  if (!ctx) return canvas.toDataURL("image/png");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(canvas, 0, 0, w, h);
  return out.toDataURL("image/png");
}
