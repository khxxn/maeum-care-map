import art from "../assets/pogeun-art.svg";

/** 포근이 그림(Figma 240×195 상자 기준)을 width에 맞춰 줄여 그린다. */
export default function PogeunArt({ width }: { width: number }) {
  const s = width / 240;
  return (
    <div aria-hidden style={{ position: "relative", width, height: 195 * s, overflow: "hidden" }}>
      <img
        src={art}
        alt=""
        style={{ position: "absolute", left: 8.77 * s, top: 14.24 * s, width: 232.733 * s, height: 147.751 * s, maxWidth: "none" }}
      />
    </div>
  );
}
