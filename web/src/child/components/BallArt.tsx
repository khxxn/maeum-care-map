import a0 from "../assets/ball-art-0.svg";
import a1 from "../assets/ball-art-1.svg";
import a2 from "../assets/ball-art-2.svg";
import a3 from "../assets/ball-art-3.svg";
import a4 from "../assets/ball-art-4.svg";
import a5 from "../assets/ball-art-5.svg";
import a6 from "../assets/ball-art-6.svg";
import a7 from "../assets/ball-art-7.svg";
import InsetImg from "./InsetImg";

// 털어낸 날(K-22 오른쪽 장)의 먹구름 공 그림. 아이 본인의 그림·글이 아니다.
const PARTS: [string, string, string][] = [
  [a1, "79% 20% 11% 24%", "0"],
  [a2, "26% 22% 20% 25%", "-0.97% -0.99% -1% -1.03%"],
  [a3, "26% 22% 20% 29%", "-0.32% -0.19% 0 -0.13%"],
  [a4, "39.5% 32.87% 44% 38.75%", "0"],
  [a5, "48.8% 50.8% 48.8% 46.8%", "0"],
  [a5, "48.8% 42.8% 48.8% 54.8%", "0"],
  [a6, "52.25% 46% 47% 50%", "-60% -11.25%"],
  [a7, "22% 19% 66% 69%", "0"],
];

export default function BallArt() {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <img src={a0} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none" }} />
      {PARTS.map(([src, inset, bleed], i) => (
        <InsetImg key={i} src={src} inset={inset} bleed={bleed} />
      ))}
    </div>
  );
}
