import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import PogeunBubble from "../components/PogeunBubble";
import Screen from "../components/Screen";
import { markWelcomeSeen } from "../welcome";

// K-17 처음 안내. AI라는 것과 "그림과 글은 보여 주지 않아"는 Figma 문구 그대로 둔다.
export default function Welcome() {
  const navigate = useNavigate();
  return (
    <Screen>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", paddingLeft: 80 }}>
        <PogeunBubble
          lines={[
            "안녕! 나는 AI 친구 포근이야. 네가 그린 그림이랑 쓴 글을 보고 같이 이야기해 줄게.",
            "그림과 글은 보여 주지 않아. 일기를 쓴 날, 기분 이름, 자주 나오는 이야기만 짧게 전해 줘.",
            "하루에 한 장씩 쓰면 달마다 일기책이 한 권씩 책장에 꽂혀.",
          ]}
        >
          <Button
            onClick={() => {
              markWelcomeSeen();
              navigate("/shelf");
            }}
          >
            알겠어, 시작할래
          </Button>
        </PogeunBubble>
      </div>
    </Screen>
  );
}
