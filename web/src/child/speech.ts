import { useCallback, useEffect, useRef, useState } from "react";

type Result = ArrayLike<{ transcript: string }>;
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<Result> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type Ctor = new () => Recognition;

function getCtor(): Ctor | null {
  const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Web Speech API(ko-KR, interimResults). 지원하지 않거나 마이크가 막히면 supported=false → 글자 입력으로 대신한다. */
export function useSpeech(onText: (text: string) => void) {
  const rec = useRef<Recognition | null>(null);
  const [listening, setListening] = useState(false);
  const [failed, setFailed] = useState(false);
  const Rec = getCtor();

  const start = useCallback(() => {
    const C = getCtor();
    if (!C) return;
    const r = new C();
    r.lang = "ko-KR";
    r.interimResults = true;
    r.continuous = true;
    r.onresult = (e) => {
      let s = "";
      for (let i = 0; i < e.results.length; i++) s += e.results[i][0].transcript;
      onText(s);
    };
    r.onend = () => setListening(false);
    r.onerror = () => {
      setFailed(true);
      setListening(false);
    };
    rec.current = r;
    r.start();
    setListening(true);
  }, [onText]);

  const stop = useCallback(() => rec.current?.stop(), []);
  const abort = useCallback(() => rec.current?.abort(), []);

  useEffect(() => () => rec.current?.abort(), []);

  return { supported: Rec !== null && !failed, listening, start, stop, abort };
}
