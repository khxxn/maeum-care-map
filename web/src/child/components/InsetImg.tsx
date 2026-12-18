/** Figma가 상자(inset) 안에 도형을 살짝 넘치게(bleed) 놓은 구조를 그대로 옮긴다. */
export default function InsetImg({ src, inset, bleed, opacity }: { src: string; inset: string; bleed: string; opacity?: number }) {
  return (
    <div style={{ position: "absolute", inset, opacity }}>
      <div style={{ position: "absolute", inset: bleed }}>
        <img src={src} alt="" style={{ display: "block", width: "100%", height: "100%", maxWidth: "none" }} />
      </div>
    </div>
  );
}
