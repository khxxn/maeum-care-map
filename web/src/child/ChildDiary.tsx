import { useState } from "react";
import { analyzeDiary, type DiaryOut } from "../shared/api";
import { EMERGENCY_CONTACTS } from "../shared/emergency";

// TODO(A 담당): 캔버스 그리기, 2~3턴 대화, 구겨 버리기 / 내일로 미루기
// 규칙: 점수·태그·기관 추천을 이 화면에 절대 표시하지 않는다.
export default function ChildDiary() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<DiaryOut | null>(null);
  const [failed, setFailed] = useState(false);

  async function submit() {
    try {
      setResult(await analyzeDiary(text));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  const contacts = result?.risk ? result.emergency_contacts : [];
  return (
    <section>
      <h2>오늘 하루를 그려 볼래?</h2>
      <p>나는 AI야. 그림과 글은 보여 주지 않고, 자주 나오는 이야기만 짧게 전해 줘.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} cols={40} />
      <div>
        <button onClick={submit}>다 썼어</button>
      </div>
      {result && <p>{result.empathy_reply}</p>}
      {(contacts.length > 0 || failed) && (
        <ul>
          {(contacts.length ? contacts : EMERGENCY_CONTACTS).map((c) => (
            <li key={c.tel}>
              <a href={`tel:${c.tel}`}>{c.name}</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
