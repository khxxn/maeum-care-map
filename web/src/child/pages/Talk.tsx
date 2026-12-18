import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeDiary, talk, type Turn } from "../../shared/api";
import { detectRisk } from "../../shared/risk";
import iconBack from "../assets/icon-back.svg";
import iconMic from "../assets/icon-mic.svg";
import iconStop from "../assets/icon-stop.svg";
import Button from "../components/Button";
import Header from "../components/Header";
import IconButton from "../components/IconButton";
import PogeunArt from "../components/PogeunArt";
import Stage from "../components/Stage";
import { glassPill } from "../glass";
import { goHelp } from "../help";
import { saveCloud, saveTurns, session } from "../session";
import { useSpeech } from "../speech";
import { theme } from "../theme";

const { color } = theme;
const MOODS = ["심심함", "외로움", "속상함", "화남", "걱정", "무서움", "피곤함"];
const TOTAL = 4;
// API가 죽어도 나가는 기본 공감 문구. 백엔드 app/llm/client.py FALLBACK_REPLY와 같은 문장
const FALLBACK_REPLY = "오늘 이야기를 들려줘서 고마워. 그 기분, 같이 구겨서 버려 볼까?";

const bubble = (child: boolean) => ({
  background: child ? color.yellow : color.surface,
  borderRadius: child ? "22px 22px 8px 22px" : theme.radius.bubble,
  padding: "14px 20px",
  maxWidth: child ? 700 : 541,
  fontSize: theme.font.size.body,
  lineHeight: "30px",
  color: color.ink,
  alignSelf: child ? "flex-end" : "flex-start",
});

/** K-07 처음 · K-08a 듣는 중 · K-08 이어서 · K-09 끝. 한 화면의 상태다. */
export default function Talk() {
  const navigate = useNavigate();
  const image = session.drawing;
  const [turns, setTurns] = useState<Turn[]>([]);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false); // "글자로 쓰기"로 연 입력 칸
  const endRef = useRef<HTMLDivElement>(null);

  // 대화가 끝나거나 중간에 끝내도 한 번만 분석·저장한다(답이 없어도 기분은 남김, 원문은 서버에 저장되지 않음)
  const analyzed = useRef(false);
  const saveAnalysis = useCallback(
    (all: Turn[]) => {
      const answers = all.filter((t) => t.role === "child").map((t) => t.text).join("\n");
      if (analyzed.current) return;
      if (!session.kidId) return console.warn("[마음일기] 로그인 코드가 없어 오늘 기록을 남기지 않았어요. 코드로 다시 들어와 주세요.");
      analyzed.current = true;
      void analyzeDiary(answers, { imageB64: image ?? undefined, kidId: session.kidId, mood: session.mood ?? undefined }).catch((e) => {
        analyzed.current = false;
        console.warn("[마음일기] 오늘 기록 저장 실패", e);
      });
    },
    [image],
  );

  const request = useCallback(
    (base: Turn[]) =>
      talk(base, base.length === 0 ? (image ?? undefined) : undefined)
        .then((out) => {
          if (out.risk) return goHelp(navigate);
          const next = [...base, { role: "pogeun" as const, text: out.message }];
          saveTurns(next);
          setTurns(next);
          setStep(out.step);
          setDone(out.done);
          setStatus("ready");
          if (out.done) saveAnalysis(base);
        })
        .catch(() => setStatus("error")),
    [image, navigate, saveAnalysis],
  );

  useEffect(() => {
    if (!image) {
      navigate("/write/draw", { replace: true });
      return;
    }
    void request([]);
  }, [image, navigate, request]);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [turns, status]);

  const onSpeech = useCallback(
    (text: string) => {
      if (detectRisk(text)) return goHelp(navigate); // 말하는 도중에도 위험어는 즉시. 화면 상태를 건드리기 전에 빠져나온다
      setDraft(text);
      setTyping(true); // 말로 인식된 글도 고칠 수 있게 입력 칸을 연다
    },
    [navigate],
  );
  const speech = useSpeech(onSpeech);

  const submit = (raw: string) => {
    const text = raw.trim();
    if (!text || status !== "ready" || done) return;
    if (detectRisk(text)) return goHelp(navigate); // 서버·LLM보다 먼저, 규칙 사전
    speech.abort();
    const mood = MOODS.find((m) => text.includes(m));
    if (step === TOTAL - 1 && mood) saveCloud(mood);
    const base = [...turns, { role: "child" as const, text }];
    setTurns(base);
    setDraft("");
    setStatus("loading");
    void request(base);
  };

  const left = TOTAL - step;
  const showEditor = !done && (!speech.supported || typing);
  const canAnswer = status === "ready" && !done;

  return (
    <Stage>
      <div style={{ position: "absolute", inset: 0, padding: "22px 24px 38px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: 16, overflow: "hidden" }}>
        <Header
          title="포근이랑 이야기"
          sub="3. 말로 답하기"
          left={<IconButton label="그림으로 돌아가기" icon={iconBack} onClick={() => navigate("/write/draw")} />}
          right={<span style={{ background: color.surface, color: color.ink, borderRadius: 999, height: 38, minWidth: 52, padding: "0 12px", display: "grid", placeItems: "center", fontSize: 17.6, fontWeight: 400, letterSpacing: 0.704 }}>{step} / {TOTAL}</span>}
        />
        <div style={{ display: "grid", gridTemplateColumns: "389.33px 778.67px", columnGap: 32, width: 1200, flex: 1, minHeight: 0 }}>
          <aside style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 16 }}>
            <figure style={{ margin: 0, width: 272, height: 304, boxSizing: "border-box", padding: "14px 16px 0", background: color.surface, transform: "rotate(-1deg)", filter: "drop-shadow(0 6px 9px #24181038)" }}>
              {image && <img src={image} alt="오늘의 그림" style={{ display: "block", width: "100%", height: 240, objectFit: "cover", background: "#fff" }} />}
              <figcaption style={{ textAlign: "center", padding: "12px 0", fontFamily: theme.font.serif, fontSize: 18.4, color: color.noteSub }}>오늘의 그림</figcaption>
            </figure>
            <div style={{ height: 111, marginTop: 0, position: "relative", width: 160 }}>
              <div style={{ position: "absolute", top: -19, left: 0 }}>
                <PogeunArt width={160} />
              </div>
            </div>
          </aside>
          <section style={{ display: "flex", flexDirection: "column", gap: 16, minHeight: 0 }}>
            <div style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: 16, paddingRight: 6 }} aria-live="polite">
              {turns.map((t, i) => (
                <p key={i} style={{ ...bubble(t.role === "child"), margin: 0 }}>
                  {t.text}
                </p>
              ))}
              {status === "loading" && <p style={{ ...bubble(false), margin: 0, opacity: 0.7 }}>…</p>}
              {status === "error" && (
                <div style={{ ...bubble(false), display: "flex", alignItems: "center", gap: 12 }}>
                  {FALLBACK_REPLY}
                  <Button onClick={() => { setStatus("loading"); void request(turns); }} style={{ minWidth: 0, minHeight: 48, padding: "6px 20px", fontSize: 19.2 }}>
                    다시 이야기하기
                  </Button>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {canAnswer && step === TOTAL - 1 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {MOODS.map((m) => (
                  <button key={m} onClick={() => submit(m)} style={{ background: color.surface, color: color.ink, border: 0, borderRadius: 999, height: 48, padding: "0 18px", fontFamily: theme.font.regular, fontWeight: 700, fontSize: 18.4, cursor: "pointer" }}>
                    {m}
                  </button>
                ))}
              </div>
            )}

            {showEditor && (
              <div style={{ display: "flex", gap: 12, alignItems: "stretch" }}>
                <textarea
                  aria-label="포근이에게 하는 말"
                  value={draft}
                  onChange={(e) => onSpeech(e.target.value)}
                  placeholder={speech.supported ? "" : "여기에 글자로 적어 줘."}
                  rows={2}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      submit(draft);
                    }
                  }}
                  style={{ flex: 1, background: theme.color.input, border: `1px solid ${theme.color.inputBorder}`, borderRadius: theme.radius.input, padding: "10px 14px", fontFamily: theme.font.regular, fontSize: theme.font.size.body, color: color.ink, resize: "none" }}
                />
                <Button onClick={() => submit(draft)} disabled={!canAnswer || draft.trim() === ""} style={{ minWidth: 0, minHeight: 48, padding: "0 24px", opacity: canAnswer && draft.trim() ? 1 : 0.5 }}>
                  보낼게
                </Button>
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 17 }}>
              {speech.supported && (
                <button
                  aria-label={speech.listening ? "말하기 멈추기" : "마이크 누르고 말하기"}
                  onClick={() => (speech.listening ? speech.stop() : speech.start())}
                  disabled={!canAnswer}
                  style={{ width: 88, height: 88, borderRadius: 44, border: 0, background: color.primary, display: "grid", placeItems: "center", cursor: "pointer", opacity: done ? 0.5 : 1, position: "relative", padding: 0 }}
                >
                  <img src={speech.listening ? iconStop : iconMic} alt="" width={speech.listening ? 32 : 40} height={speech.listening ? 32 : 40} />
                  {speech.listening && <span aria-hidden style={{ position: "absolute", inset: -13.5, borderRadius: "50%", border: `3.9px solid ${color.primary}`, opacity: 0.08 }} />}
                </button>
              )}
              {speech.supported && !done && (
                <button aria-expanded={typing} onClick={() => setTyping((t) => !t)} style={{ ...glassPill, minHeight: 48 }}>
                  글자로 쓰기
                </button>
              )}
              <span style={{ color: color.cream, fontSize: 18.4 }}>
                {done ? "이야기 끝! 잘했어." : speech.listening ? "듣고 있어. 다 말하면 네모를 눌러 줘." : speech.supported ? "마이크를 누르고 말해 봐." : "글자로 적어서 보내 줘."}
              </span>
            </div>

            {done || status === "error" ? (
              <Button onClick={() => { saveAnalysis(turns); navigate("/tidy"); }} style={{ alignSelf: "flex-start", minWidth: 0, padding: "10px 24px" }}>
                끝내고 먹구름 종이 만들기
              </Button>
            ) : (
              <button onClick={() => { saveAnalysis(turns); navigate("/tidy"); }} style={{ ...glassPill, alignSelf: "flex-start", opacity: 0.6 }}>
                끝내기 (질문 {left}개 남았어)
              </button>
            )}
          </section>
        </div>
      </div>
    </Stage>
  );
}
