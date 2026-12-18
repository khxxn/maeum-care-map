/** SVG 모양은 그대로 쓰고 색만 바꿀 때(선택됨 표시 등). */
export default function MaskIcon({ src, size = 24, color }: { src: string; size?: number; color: string }) {
  return (
    <span
      aria-hidden
      style={{
        display: "block",
        width: size,
        height: size,
        background: color,
        WebkitMaskImage: `url("${src}")`,
        maskImage: `url("${src}")`,
        WebkitMaskSize: "100% 100%",
        maskSize: "100% 100%",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
      }}
    />
  );
}
