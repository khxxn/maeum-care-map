import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { checkCode, kidIdFor } from "../auth";
import { session } from "../session";
import { hasSeenWelcome } from "../welcome";
import Button from "../components/Button";
import Card from "../components/Card";
import PogeunBubble from "../components/PogeunBubble";
import Screen from "../components/Screen";
import { theme } from "../theme";

// K-00 코드로 로그인. 성공하면 K-17(처음 안내)로. 이미 본 기기면 바로 책장(K-01)으로.
export default function Login() {
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const navigate = useNavigate();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!(await checkCode(code))) return setWrong(true);
    session.kidId = kidIdFor(code);
    navigate(hasSeenWelcome() ? "/shelf" : "/welcome");
  }

  return (
    <Screen>
      <form
        onSubmit={submit}
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: 80,
        }}
      >
        <PogeunBubble
          lines={[
            <>
              안녕, 나는 포근이야!
              <br />
              보호자에게 받은 코드를 넣고 마음일기를 시작해 봐.
            </>,
          ]}
        >
          <Card tail style={{ width: 544, boxSizing: "border-box" }}>
            <label htmlFor="code">로그인 코드</label>
            <input
              id="code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setWrong(false);
              }}
              placeholder="코드 입력"
              autoComplete="off"
              style={{
                display: "block",
                width: "100%",
                boxSizing: "border-box",
                minHeight: theme.touchMin,
                padding: "0 14px",
                background: theme.color.input,
                border: `1.5px solid ${theme.color.inputBorder}`,
                borderRadius: theme.radius.input,
                color: theme.color.ink,
                fontFamily: theme.font.regular,
                fontSize: theme.font.size.body,
              }}
            />
          </Card>
          <Card tail>
            {wrong
              ? "코드가 맞지 않아. 다시 한번 확인해 줄래?"
              : "코드가 없으면 보호자에게 물어봐 줘."}
          </Card>
          <Button type="submit">시작할래</Button>
        </PogeunBubble>
      </form>
    </Screen>
  );
}
