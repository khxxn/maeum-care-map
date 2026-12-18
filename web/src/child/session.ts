import type { Turn } from "../shared/api";

// 오늘 한 장을 쓰는 동안만 메모리에 둔다. 서버·저장소에 아동 원문을 남기지 않는다.
export const session: { drawing: string | null; turns: Turn[]; cloud: string } = {
  drawing: null,
  turns: [],
  cloud: "속상함",
};

export function resetSession() {
  session.drawing = null;
  session.turns = [];
}

export const saveDrawing = (png: string) => {
  resetSession();
  session.drawing = png;
};
export const saveTurns = (turns: Turn[]) => {
  session.turns = turns;
};
export const saveCloud = (name: string) => {
  session.cloud = name;
};
