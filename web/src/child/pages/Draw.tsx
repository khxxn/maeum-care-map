import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import iconCheck from "../assets/tool-check.svg";
import iconClear from "../assets/tool-clear.svg";
import iconClose from "../assets/tool-close.svg";
import iconCrayon from "../assets/tool-crayon.svg";
import iconEraser from "../assets/tool-eraser.svg";
import iconMarker from "../assets/tool-marker.svg";
import iconUndo from "../assets/tool-undo.svg";
import Button from "../components/Button";
import Header from "../components/Header";
import IconButton from "../components/IconButton";
import MaskIcon from "../components/MaskIcon";
import Stage from "../components/Stage";
import { COLORS, SIZES, drawStroke, exportPng, paintAll, type Stroke, type Tool } from "../draw";
import { glass } from "../glass";
import { saveDrawing } from "../session";
import { theme } from "../theme";

const { color } = theme;
const W = 1392;
const H = 700;

const TOOLS: { tool: Tool; label: string; icon: string }[] = [
  { tool: "crayon", label: "크레파스", icon: iconCrayon },
  { tool: "marker", label: "사인펜", icon: iconMarker },
  { tool: "eraser", label: "지우개", icon: iconEraser },
];

const toolBtn = (on: boolean) => ({
  flexShrink: 0,
  width: 48,
  height: 48,
  borderRadius: 24,
  display: "grid",
  placeItems: "center",
  padding: 0,
  cursor: "pointer",
  background: on ? color.note : color.glass,
  border: `1px solid ${on ? color.note : color.glassBorder}`,
});

const Divider = () => <div style={{ width: 2, alignSelf: "stretch", margin: "8px 2px", background: color.divider, flexShrink: 0 }} />;

/** K-06 그리기. 손가락·펜·마우스(Pointer 이벤트)로 그린다. */
export default function Draw() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const current = useRef<{ id: number; stroke: Stroke } | null>(null);
  const [tool, setTool] = useState<Tool>("crayon");
  const [sizeIdx, setSizeIdx] = useState(1);
  const [colorIdx, setColorIdx] = useState(0);
  const [count, setCount] = useState(0);

  const ctx = () => canvasRef.current?.getContext("2d") ?? null;
  const repaint = () => {
    const c = ctx();
    if (c) paintAll(c, W, H, strokes.current);
    setCount(strokes.current.length);
  };

  useEffect(() => {
    const c = canvasRef.current?.getContext("2d");
    if (c) paintAll(c, W, H, []);
  }, []);

  const point = (e: RPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
  };

  const down = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (current.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const stroke: Stroke = { tool, color: COLORS[colorIdx], size: SIZES[sizeIdx].px, pts: [point(e)] };
    current.current = { id: e.pointerId, stroke };
    const c = ctx();
    if (c) drawStroke(c, stroke);
  };
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    const cur = current.current;
    if (!cur || cur.id !== e.pointerId) return;
    const p = point(e);
    const prev = cur.stroke.pts[cur.stroke.pts.length - 1];
    cur.stroke.pts.push(p);
    const c = ctx();
    if (c) drawStroke(c, { ...cur.stroke, pts: [prev, p] });
  };
  const up = (e: RPointerEvent<HTMLCanvasElement>) => {
    const cur = current.current;
    if (!cur || cur.id !== e.pointerId) return;
    current.current = null;
    strokes.current.push(cur.stroke);
    repaint();
  };

  const undo = () => {
    strokes.current.pop();
    repaint();
  };
  const clear = () => {
    strokes.current = [];
    repaint();
  };
  const finish = () => {
    if (!canvasRef.current || strokes.current.length === 0) return;
    saveDrawing(exportPng(canvasRef.current));
    navigate("/write/talk");
  };

  return (
    <Stage>
      <div style={{ position: "absolute", inset: 0, padding: "22px 24px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Header title="오늘 한 장" sub="2. 그리기" left={<IconButton label="그만 그리기" icon={iconClose} onClick={() => navigate("/shelf")} />} />
        <div role="toolbar" aria-label="그리기 도구" style={{ ...glass, width: W, height: 62, boxSizing: "border-box", borderRadius: 999, display: "flex", alignItems: "center", gap: 10, padding: "6px 8px 6px 10px", flexShrink: 0 }}>
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            {TOOLS.map((t) => (
              <button key={t.tool} aria-label={t.label} aria-pressed={tool === t.tool} onClick={() => setTool(t.tool)} style={toolBtn(tool === t.tool)}>
                <MaskIcon src={t.icon} color={tool === t.tool ? color.ink : color.cream} />
              </button>
            ))}
          </div>
          <Divider />
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            {SIZES.map((s, i) => (
              <button key={s.label} aria-label={`${s.label} (${s.px})`} aria-pressed={sizeIdx === i} onClick={() => setSizeIdx(i)} style={toolBtn(sizeIdx === i)}>
                <span style={{ width: s.dot, height: s.dot, borderRadius: s.dot / 2, background: sizeIdx === i ? color.ink : color.cream }} />
              </button>
            ))}
          </div>
          <Divider />
          <div style={{ display: "flex", gap: 6, padding: "0 3px", alignItems: "center", flexShrink: 0 }}>
            {COLORS.map((c, i) => (
              <button
                key={c}
                aria-label={`색 ${c}`}
                aria-pressed={colorIdx === i}
                onClick={() => setColorIdx(i)}
                style={{ flexShrink: 0, width: 36, height: 36, borderRadius: 18, padding: 0, cursor: "pointer", background: c, border: `2px solid ${color.note}`, boxShadow: colorIdx === i ? `0 0 0 3px ${color.yellow}` : "none" }}
              />
            ))}
          </div>
          <div style={{ flex: 1, minWidth: 0 }} />
          <Divider />
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
            <button aria-label="되돌리기" onClick={undo} disabled={count === 0} style={{ ...toolBtn(false), opacity: count === 0 ? 0.5 : 1 }}>
              <img src={iconUndo} alt="" width={24} height={24} />
            </button>
            <button aria-label="전체 지우기" onClick={clear} disabled={count === 0} style={{ ...toolBtn(false), opacity: count === 0 ? 0.5 : 1 }}>
              <img src={iconClear} alt="" width={24} height={24} />
            </button>
            <div style={{ paddingLeft: 4 }}>
              <Button
                onClick={finish}
                disabled={count === 0}
                style={{ minWidth: 0, minHeight: 48, padding: "0 22px", fontSize: 17.6, display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap", flexShrink: 0, opacity: count === 0 ? 0.5 : 1 }}
              >
                <img src={iconCheck} alt="" width={20} height={20} />
                다 그렸어
              </Button>
            </div>
          </div>
        </div>
        <div style={{ position: "relative", width: W, height: H, borderRadius: 18, overflow: "hidden", background: "#fff", boxShadow: theme.shadow.glass, flexShrink: 0 }}>
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            aria-label="그림 그리는 곳"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            style={{ display: "block", width: W, height: H, touchAction: "none", cursor: "crosshair" }}
          />
          <div style={{ position: "absolute", left: 14, top: 14, background: "#fffdf8d9", padding: "5px 14px", borderRadius: 10, color: color.noteSub, fontSize: 22, fontWeight: 700, pointerEvents: "none" }}>
            지금 마음을 그려 봐
          </div>
        </div>
      </div>
    </Stage>
  );
}
