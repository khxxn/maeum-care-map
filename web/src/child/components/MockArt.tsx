import type { Art } from "../mockDiaries";
import BallArt from "./BallArt";

/** 가상 그림(실제 아이 그림이 아님). 365×365 사진 칸에 맞춘 간단한 SVG. */
export default function MockArt({ art, drawing }: { art: Art; drawing?: string }) {
  if (art === "ball") return <BallArt />;
  if (art === "drawing" && drawing) {
    return <img src={drawing} alt="" style={{ width: "100%", height: "100%", objectFit: "contain", background: "#fff" }} />;
  }
  return (
    <svg viewBox="0 0 365 365" width="100%" height="100%" aria-hidden>
      <rect width="365" height="365" fill="#fffdf8" />
      {art === "cat" && (
        <>
          <circle cx="75" cy="85" r="8" fill="#e8a6b6" />
          <circle cx="285" cy="100" r="7" fill="#6f8ac6" />
          <ellipse cx="170" cy="270" rx="95" ry="70" fill="#f2b469" />
          <circle cx="180" cy="185" r="62" fill="#f2b469" />
          <path d="M132 150 L142 95 L170 135 Z M190 135 L218 95 L228 150 Z" fill="#f2b469" />
          <circle cx="160" cy="180" r="6" fill="#4a3a30" />
          <circle cx="202" cy="180" r="6" fill="#4a3a30" />
          <path d="M170 200 Q181 212 192 200" stroke="#4a3a30" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M110 190 L145 198 M110 210 L145 208 M218 198 L255 190 M218 208 L255 210" stroke="#4a3a30" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {art === "sun" && (
        <>
          <circle cx="182" cy="170" r="70" fill="#f2c94c" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="182" y1="60" x2="182" y2="30" stroke="#eaa743" strokeWidth="10" strokeLinecap="round" transform={`rotate(${a} 182 170)`} />
          ))}
          <rect x="0" y="290" width="365" height="75" fill="#a8d08d" />
        </>
      )}
      {art === "house" && (
        <>
          <rect x="95" y="170" width="175" height="130" fill="#e7b98f" />
          <path d="M80 175 L182 90 L285 175 Z" fill="#c2502a" />
          <rect x="165" y="225" width="40" height="75" fill="#7a5236" />
          <rect x="0" y="300" width="365" height="65" fill="#a8d08d" />
        </>
      )}
      {art === "scribble" && (
        <path d="M70 120 L150 250 M60 235 Q140 300 215 215" stroke="#4a4a4a" strokeWidth="14" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}
