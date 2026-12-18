import { useEffect, useState } from "react";
import { guardianPlaces, type PlaceRec } from "../shared/api";
import { MAP_MIN_COUNT, serverTags, type Kid } from "./data";
import { loadProfile } from "./profile";
import { PILDONG } from "./welfare";

/** 추천 기관 요청 문자열. 태그·학년·가구 정보만(아이 원문 없음). shortcut: 지역은 필동 중심 고정, 지역 좌표 표가 생기면 profile.dong으로. */
export function placesQuery(kid: Kid) {
  const p = loadProfile();
  const q = new URLSearchParams({ lat: String(PILDONG[0]), lng: String(PILDONG[1]), grade: String(parseInt(kid.grade.replace(/\D/g, "")) || 3), house_type: p.houseType, income: p.income });
  for (const t of serverTags(kid, MAP_MIN_COUNT)) q.append("tags", t);
  return q.toString();
}

/** null = 불러오는 중, "failed" = 실패. 태그가 바뀌면(아이 기록 반영) 다시 부른다. */
export function usePlaces(kid: Kid | undefined) {
  const query = kid ? placesQuery(kid) : "";
  const [state, setState] = useState<{ key: string; places: PlaceRec[] | "failed" } | null>(null);
  useEffect(() => {
    if (!kid?.id) return;
    const key = `${kid.id}?${query}`;
    guardianPlaces(kid.id, query)
      .then((places) => setState({ key, places }))
      .catch(() => setState({ key, places: "failed" }));
  }, [kid?.id, query]);
  return state && kid && state.key === `${kid.id}?${query}` ? state.places : null;
}
