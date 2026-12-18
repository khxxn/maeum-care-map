import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { Book } from "../mockDiaries";

// 값은 전부 피그마 "04 3D 책장 · 움직임"(= maeum-assets/spec/3d-shelf.md, 3d-motion.md) 그대로.
const COVER = ["#3F4E73", "#E9E0CC", "#8C3B3B", "#6F8F79", "#C9963F", "#6E87AE", "#5B4637", "#B5767A", "#8A8F5A", "#2F5A62", "#D8C9A6", "#7A5C8E"];
const INK = "#4A3A30";
const VT = Math.tan((14 * Math.PI) / 180);
const CAM_Y = 1.28;
const ease = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const TAP_PX = 16; // 손가락이 이보다 많이 움직이면 쓸어내린 것
const TAP_MS = 600; // 이보다 오래 누르면 톡이 아님

export const monthHash = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

// ---- 책 무늬(캔버스 텍스처)
function cloud(c: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  c.fillStyle = "#fff";
  for (const [x, y, r] of [[-34, 8, 26], [-8, -14, 34], [26, -2, 28], [40, 16, 20], [-44, 22, 16]]) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  c.beginPath();
  c.roundRect(-58, 6, 116, 36, 18);
  c.fill();
  c.fillStyle = INK;
  for (const x of [-14, 14]) {
    c.beginPath();
    c.arc(x, 12, 4.5, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.lineCap = "round";
  c.beginPath();
  c.arc(0, 18, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  c.stroke();
  c.fillStyle = "rgba(235,169,185,.7)";
  for (const x of [-28, 28]) {
    c.beginPath();
    c.arc(x, 22, 6, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function star(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, rot: number, color: string) {
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.lineJoin = "round";
  c.lineWidth = 12; // 바깥 6px 흰 테두리
  c.strokeStyle = "#fff";
  c.stroke();
  c.fillStyle = color;
  c.fill();
  c.restore();
}

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const c = el.getContext("2d")!;
  c.textAlign = "center";
  c.textBaseline = "middle";
  draw(c);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = 8;
  return t;
}

const dashedBox = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string, lw: number, dash: number[]) => {
  c.save();
  c.setLineDash(dash);
  c.strokeStyle = color;
  c.lineWidth = lw;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.stroke();
  c.restore();
};

const spineTex = (month: number, empty: boolean) =>
  canvasTex(160, 470, (c) => {
    c.fillStyle = empty ? "#EFE8DA" : "#FFFDF8";
    c.beginPath();
    c.roundRect(6, 6, 148, 458, 22);
    c.fill();
    dashedBox(c, 18, 18, 124, 434, 14, "rgba(74,58,48,.25)", 3, [10, 8]);
    const chars = [...`${month}월`];
    const size = chars.length === 2 ? 100 : 88;
    c.fillStyle = INK;
    c.font = `700 ${size}px Gaegu`;
    const y0 = 235 - ((chars.length - 1) * size * 0.92) / 2 - 20;
    chars.forEach((ch, i) => c.fillText(ch, 80, y0 + i * size * 0.92));
    c.fillStyle = "rgba(74,58,48,.6)";
    c.font = "34px 'Gowun Batang'";
    c.fillText("'26", 80, 420);
  });

const coverTex = (month: number, pages: number) =>
  canvasTex(592, 800, (c) => {
    c.fillStyle = "#FFFDF8";
    c.beginPath();
    c.roundRect(8, 8, 576, 784, 40);
    c.fill();
    dashedBox(c, 30, 30, 532, 740, 28, "rgba(74,58,48,.3)", 4, [16, 12]);
    c.fillStyle = "rgba(74,58,48,.65)";
    c.font = "40px 'Gowun Batang'";
    c.fillText("2026", 296, 120);
    c.fillStyle = INK;
    c.font = "700 170px Gaegu";
    c.fillText(`${month}월`, 296, 250);
    c.font = "54px 'Gowun Batang'";
    c.fillText("마음일기", 296, 370);
    cloud(c, 296, 520, 2.1);
    star(c, 470, 450, 34, 0.3, "#F1D36C");
    star(c, 130, 640, 24, -0.2, "#EBA9B9");
    c.fillStyle = "rgba(74,58,48,.7)";
    c.font = "36px Gaegu";
    c.fillText(pages ? `${pages}장` : "빈 책", 296, 710);
  });

const firstPageTex = (month: number, pages: number) =>
  canvasTex(600, 980, (c) => {
    c.fillStyle = "#F6EFE1";
    c.fillRect(0, 0, 600, 980);
    c.fillStyle = "rgba(74,58,48,.12)";
    for (let y = 20; y < 980; y += 28)
      for (let x = 20; x < 600; x += 28) {
        c.beginPath();
        c.arc(x, y, 2, 0, Math.PI * 2);
        c.fill();
      }
    c.fillStyle = INK;
    c.font = "36px 'Gowun Batang'";
    c.fillText("2026", 300, 300);
    c.font = "700 150px Gaegu";
    c.fillText(`${month}월`, 300, 420);
    c.font = "50px 'Gowun Batang'";
    c.fillText("마음일기", 300, 530);
    cloud(c, 300, 660, 1.6);
    c.fillStyle = INK;
    c.font = "36px Gaegu";
    c.fillText(pages ? `${pages}장을 모았어` : "아직 빈 책이야", 300, 790);
  });

type Slot = {
  id: string;
  obj: THREE.Object3D;
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  sy: number;
  lift: number;
  pivot?: THREE.Object3D;
};
type Tween = { dur: number; start: number; step: (k: number) => void; done: () => void };

type Props = {
  books: Book[];
  pickedId: string | null; // 꺼내 들고 있을 책(라우트 /shelf/:bookId)
  opening: boolean; // true면 들고 있는 책을 펼친 뒤 onOpened
  onPick: (id: string) => void;
  onBackdrop: () => void;
  onHover: (id: string | null) => void;
  onOpened: (id: string) => void;
  onFail: () => void;
};

/** 마음 책장 3D(three.js + shelf.glb). 화면 위 UI는 부모(Shelf)가 DOM으로 그린다. */
export default function Shelf3D(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef(props);
  const sync = useRef<() => void>(() => {});

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      console.warn("[마음 책장] 3D를 못 띄워서 2D로 보여요");
      live.current.onFail();
      return;
    }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    Object.assign(renderer.domElement.style, { width: "100%", height: "100%", display: "block", touchAction: "pan-y" }); // 세로로 쓸면 페이지 스크롤, 톡은 책 고르기
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    const look = new THREE.Vector3(0, 1.12, 0);
    scene.add(new THREE.HemisphereLight("#FFF3E2", "#5A4636", 1.25));
    const sun = new THREE.DirectionalLight("#FFE4C4", 2.6);
    sun.position.set(-2.4, 4.2, 5);
    sun.target.position.copy(look);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -1.4, near: 1, far: 14 });
    scene.add(sun, sun.target);
    const fill = new THREE.DirectionalLight("#FFF6EE", 0.55);
    fill.position.set(3, 1.5, 4);
    scene.add(fill);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.ShadowMaterial({ opacity: 0.3 }));
    wall.position.set(0, 2, -0.33);
    wall.receiveShadow = true;
    scene.add(wall);
    const dimMat = new THREE.MeshBasicMaterial({ color: "#1F150E", transparent: true, opacity: 0, depthWrite: false });
    const dim = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), dimMat);
    dim.renderOrder = 1;
    dim.visible = false;
    scene.add(dim);

    let aspect = 1;
    const fit = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      aspect = w / h;
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      if (state === "open") return;
      const camZ = Math.max((2.28 * 1.34) / (2 * VT), (3.1 * 1.1) / (2 * VT * aspect));
      camera.position.set(0, CAM_Y, camZ);
      camera.lookAt(0, CAM_Y, 0);
    };

    let state: "loading" | "shelf" | "busy" | "picked" | "open" = "loading";
    const slots: Slot[] = [];
    let held: Slot | null = null;
    let tween: Tween | null = null;
    const run = (dur: number, step: (k: number) => void) =>
      new Promise<void>((done) => {
        tween = { dur, start: performance.now(), step, done };
      });

    const pick = async (s: Slot) => {
      state = "busy";
      held = s;
      s.lift = 0;
      const from = s.obj.position.clone();
      const out = s.pos.clone().add(new THREE.Vector3(0, 0.05, 0.6));
      await run(420, (k) => s.obj.position.lerpVectors(from, out, easeOut(k)));
      const camZ = camera.position.z;
      const dist = Math.max(2.2, (0.8 * s.sy) / (0.6 * 2 * VT));
      const viewW = 2 * dist * VT * aspect;
      const target = new THREE.Vector3(-viewW * 0.13, CAM_Y - 0.03, camZ - dist);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.04, -Math.PI / 2 + 0.16, 0.035, "YXZ"));
      dim.visible = true;
      dim.position.set(0, look.y, camZ - dist - 0.7);
      dim.lookAt(camera.position);
      await run(760, (k) => {
        const e = ease(k);
        s.obj.position.lerpVectors(out, target, e);
        s.obj.position.y += Math.sin(k * Math.PI) * 0.18;
        s.obj.quaternion.slerpQuaternions(s.quat, q, e);
        dimMat.opacity = 0.55 * e;
      });
      state = "picked";
      reconcile();
    };

    const putBack = async (s: Slot) => {
      state = "busy";
      const from = s.obj.position.clone();
      const fromQ = s.obj.quaternion.clone();
      const mid = s.pos.clone().add(new THREE.Vector3(0, 0.05, 0.6));
      await run(640, (k) => {
        const e = ease(k);
        s.obj.position.lerpVectors(from, mid, e);
        s.obj.position.y += Math.sin(k * Math.PI) * 0.12;
        s.obj.quaternion.slerpQuaternions(fromQ, s.quat, e);
        dimMat.opacity = 0.55 * (1 - e);
      });
      await run(360, (k) => s.obj.position.lerpVectors(mid, s.pos, easeOut(k)));
      dim.visible = false;
      held = null;
      state = "shelf";
      reconcile();
    };

    const openBook = async (s: Slot) => {
      state = "busy";
      const camZ = camera.position.z;
      const dist = Math.max(2.2, (0.8 * s.sy) / (0.6 * 2 * VT));
      const from = s.obj.position.clone();
      const fromQ = s.obj.quaternion.clone();
      const target = new THREE.Vector3(0.25 * 0.98, CAM_Y - 0.02, camZ - dist - 0.25);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.02, -Math.PI / 2, 0, "YXZ"));
      await run(820, (k) => {
        s.obj.position.lerpVectors(from, target, k);
        s.obj.quaternion.slerpQuaternions(fromQ, q, k);
        if (s.pivot) s.pivot.rotation.y = -Math.PI * 0.96 * ease(Math.min(1, k * 1.15));
        dimMat.opacity = 0.55 + 0.25 * k;
      });
      const camFrom = camera.position.clone();
      const camTo = new THREE.Vector3(target.x * 0.9, target.y, target.z + 0.9);
      const lookFrom = new THREE.Vector3(0, CAM_Y, 0);
      const lookTo = new THREE.Vector3(target.x * 0.9, target.y, target.z);
      const at = new THREE.Vector3();
      await run(520, (k) => {
        const e = ease(k);
        camera.position.lerpVectors(camFrom, camTo, e);
        camera.lookAt(at.lerpVectors(lookFrom, lookTo, e));
      });
      state = "open";
      live.current.onOpened(s.id);
    };

    // 라우트(pickedId)·opening 값에 장면을 맞춘다. 움직이는 중이면 끝난 뒤 다시 부른다.
    const reconcile = () => {
      if (state === "busy" || state === "loading" || state === "open") return;
      const { pickedId, opening } = live.current;
      if (state === "shelf" && pickedId) {
        const s = slots.find((x) => x.id === pickedId);
        if (s) void pick(s);
      } else if (state === "picked" && held && held.id !== pickedId) void putBack(held);
      else if (state === "picked" && held && opening) void openBook(held);
    };
    sync.current = reconcile;

    // ---- 입력
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hoverSlot: Slot | null = null;
    const hit = (e: PointerEvent): Slot | null => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const h = ray.intersectObjects(slots.map((s) => s.obj), true)[0];
      if (!h) return null;
      return slots.find((s) => h.object === s.obj || s.obj.getObjectById(h.object.id)) ?? null;
    };
    const setHover = (s: Slot | null) => {
      if (s === hoverSlot) return;
      hoverSlot = s;
      renderer.domElement.style.cursor = s ? "pointer" : "";
      live.current.onHover(s?.id ?? null);
    };
    // 톡 친 것만 고른다: 쓸어내리기(스크롤 하듯)·오래 누르기·두 손가락은 무시
    let down: { x: number; y: number; t: number; moved: number } | null = null;
    const onMove = (e: PointerEvent) => {
      if (down) down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
      if (state === "shelf" && e.pointerType === "mouse") setHover(hit(e));
    };
    const onDown = (e: PointerEvent) => (down = e.isPrimary ? { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0 } : null);
    const onUp = (e: PointerEvent) => {
      const d = down;
      down = null;
      if (!d || !e.isPrimary) return;
      const moved = Math.max(d.moved, Math.hypot(e.clientX - d.x, e.clientY - d.y));
      if (moved > TAP_PX || e.timeStamp - d.t > TAP_MS) return;
      if (state === "shelf") {
        const s = hit(e);
        if (s) {
          setHover(null);
          live.current.onPick(s.id);
        }
      } else if (state === "picked") live.current.onBackdrop();
    };
    const onLeave = () => state === "shelf" && setHover(null);
    const cv = renderer.domElement;
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointerleave", onLeave);
    cv.addEventListener("pointercancel", () => (down = null));

    // ---- 그리기 루프
    renderer.setAnimationLoop(() => {
      const now = performance.now(); // tween.start와 같은 시계(rAF 시각과 섞으면 k가 음수가 될 수 있음)
      if (tween) {
        const t = tween;
        const k = reduced ? 1 : Math.min(1, (now - t.start) / t.dur);
        t.step(k);
        if (k >= 1) {
          tween = null;
          t.done();
        }
      }
      if (state === "shelf")
        for (const s of slots) {
          s.lift += ((s === hoverSlot ? 1 : 0) - s.lift) * 0.18;
          s.obj.position.set(s.pos.x, s.pos.y + s.lift * 0.06, s.pos.z + s.lift * 0.1);
        }
      renderer.render(scene, camera);
    });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    fit();

    // ---- 모델 읽기
    let alive = true;
    Promise.all([
      new GLTFLoader().loadAsync("/models/shelf.glb"),
      document.fonts?.load("700 100px Gaegu"),
      document.fonts?.load("36px Gaegu"),
      document.fonts?.load("40px 'Gowun Batang'"),
    ])
      .then(([gltf]) => {
        if (!alive) return;
        const root = gltf.scene;
        root.traverse((o) => {
          if (o.name.startsWith("Shelf") && o.name !== "ShelfWide") o.visible = false;
          if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true;
        });
        const proto = root.getObjectByName("Book")!;
        proto.removeFromParent();
        const plant = root.getObjectByName("Plant");
        plant?.scale.setScalar(1.8);
        plant?.position.set(1.04, 1.14, 0);
        plant?.rotation.set(0, 0.4, 0);
        const stack = root.getObjectByName("Stack");
        stack?.position.set(0.98, 0.07, 0.02);
        stack?.rotation.set(0, -0.12, 0);
        scene.add(root);

        let x = -1.25;
        live.current.books.forEach((b, i) => {
          if (i === 6) x = -1.25;
          const shelfY = i < 6 ? 1.14 : 0.07;
          const h = monthHash(`${b.month}월`);
          const sx = 1.3 + (h % 5) * 0.1;
          const sy = 0.86 + (h % 4) * 0.035;
          const t = 0.16 * sx;
          const obj = proto.clone(true);
          obj.scale.set(sx, sy, 1);
          obj.position.set(x + t / 2, shelfY + (0.8 * sy) / 2, 0.31 - 0.25 - 0.02);
          x += t + 0.012;
          const empty = b.pages === 0;
          const color = new THREE.Color(COVER[b.month - 1]);
          if (empty) color.lerp(new THREE.Color("#9C8F84"), 0.45);
          obj.traverse((o) => {
            const m = o as THREE.Mesh;
            if (!m.isMesh) return;
            const mat = (m.material as THREE.MeshStandardMaterial).clone();
            m.material = mat;
            const name = m.name.startsWith("book_") ? m.name : m.parent?.name ?? "";
            if (mat.name === "cover") {
              mat.color.copy(color);
              mat.roughness = 0.78;
            } else if (name.startsWith("book_spine_label") || name.startsWith("book_cover_label")) {
              mat.map = name.startsWith("book_spine") ? spineTex(b.month, empty) : coverTex(b.month, b.pages);
              mat.color.set("#fff");
              mat.roughness = 0.85;
              mat.transparent = true;
            } else if (name.startsWith("book_first_page")) {
              mat.map = firstPageTex(b.month, b.pages);
              mat.color.set("#fff");
              mat.roughness = 0.92;
            }
          });
          scene.add(obj);
          slots.push({ id: b.id, obj, pos: obj.position.clone(), quat: obj.quaternion.clone(), sy, lift: 0, pivot: obj.getObjectByName("book_front_pivot") });
        });
        state = "shelf";
        reconcile();
      })
      .catch((err) => {
        console.warn("[마음 책장] 3D를 못 띄워서 2D로 보여요", err);
        if (alive) live.current.onFail();
      });

    return () => {
      alive = false;
      ro?.disconnect();
      renderer.setAnimationLoop(null);
      renderer.dispose();
      cv.remove();
    };
  }, []);

  // 최신 props를 넘기고 장면을 다시 맞춘다(reconcile은 바뀐 게 없으면 아무것도 안 함).
  useEffect(() => {
    live.current = props;
    sync.current();
  });

  return <div ref={host} style={{ position: "absolute", inset: 0 }} />;
}
