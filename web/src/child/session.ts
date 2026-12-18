import type { Turn } from "../shared/api";

export type Tidied = "thrown" | "kept" | "later";

// 오늘 한 장을 쓰는 동안만 메모리에 둔다. 서버·저장소에 아동 원문을 남기지 않는다. 새로고침하면 사라진다.
export const session: {
  kidId: string | null; // 로그인 코드로 정해진 시연 자녀 id. 대화가 끝나면 이 id로 태그만 저장한다
  drawing: string | null;
  turns: Turn[];
  cloud: string;
  mood: string | null;
  tidied: Tidied | null;
} = {
  kidId: null,
  drawing: null,
  turns: [],
  cloud: "속상함",
  mood: null,
  tidied: null,
};

export function resetSession() {
  session.drawing = null;
  session.turns = [];
  session.mood = null;
  session.tidied = null;
}

export const saveMood = (mood: string) => {
  resetSession();
  session.mood = mood;
};
export const saveDrawing = (png: string) => {
  session.drawing = png;
  session.turns = [];
  session.tidied = null;
};
export const saveTurns = (turns: Turn[]) => {
  session.turns = turns;
};
export const saveCloud = (name: string) => {
  session.cloud = name;
};
export const saveTidied = (t: Tidied) => {
  session.tidied = t;
  if (t === "thrown") {
    session.drawing = null; // "그림이랑 글은 지웠어"
    session.turns = [];
  }
};
