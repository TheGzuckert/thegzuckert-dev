import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { smooth } from "@/components/scene/props/sculpt";
import { Cat, type CatMotion } from "@/components/scene/props/Cat";

type V3 = readonly [number, number, number];

// Pontos da rotina (coordenadas do quarto). Cama em (1.15, 0, -0.98); cesto em (0.2, 0, 0.35).
const BED_SPOT: V3 = [0.95, 0.57, -0.88]; // onde ela dorme no edredom
const BED_EDGE: V3 = [0.62, 0.57, -0.24]; // canto da frente-esquerda da cama
const FLOOR_LAND: V3 = [0.6, 0, 0.12]; // pouso no chão, à frente da cama
const BASKET_SIDE: V3 = [0.62, 0, 0.27]; // ao lado do cesto, longe da bolinha de lã
const BASKET: V3 = [0.2, 0.09, 0.35]; // em cima da almofada
const FACE_CAMERA = -0.75; // rosto virado para a câmera (+x, +z)

const SLEEP = 25; // segundos dormindo em cada lugar
const WALK_SPEED = 0.22; // m/s
const STEP_RATE = 11; // rad/s da passada

type Segment = {
  kind: "hold" | "pose" | "turn" | "walk" | "jump";
  dur: number;
  from: V3;
  to: V3;
  yaw0: number;
  yaw1: number;
  awake0: number;
  awake1: number;
  arc?: number;
};

/** Direção (frente do modelo = +x) para ir de a até b. */
const heading = (a: V3, b: V3) => Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
const angleDiff = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Monta a rotina cama → cesto → cama como uma lista de segmentos com duração. */
function buildRoutine() {
  const segs: Segment[] = [];
  let pos: V3 = BED_SPOT;
  let yaw = FACE_CAMERA;
  let awake = 0;

  const push = (s: Omit<Segment, "from" | "yaw0" | "awake0">) => {
    segs.push({ ...s, from: pos, yaw0: yaw, awake0: awake });
    pos = s.to;
    yaw = s.yaw1;
    awake = s.awake1;
  };
  const hold = (dur: number) => push({ kind: "hold", dur, to: pos, yaw1: yaw, awake1: awake });
  const pose = (a: number, dur: number) => push({ kind: "pose", dur, to: pos, yaw1: yaw, awake1: a });
  const turn = (to: number, extra = 0) => {
    const d = angleDiff(yaw, to) + extra;
    if (Math.abs(d) < 0.05) return;
    push({ kind: "turn", dur: 0.25 + Math.abs(d) * 0.35, to: pos, yaw1: yaw + d, awake1: 1 });
  };
  const walk = (to: V3) => {
    turn(heading(pos, to));
    const dist = Math.hypot(to[0] - pos[0], to[2] - pos[2]);
    push({ kind: "walk", dur: dist / WALK_SPEED, to, yaw1: yaw, awake1: 1 });
  };
  const jump = (to: V3, arc: number, dur: number) => {
    turn(heading(pos, to));
    push({ kind: "jump", dur, to, yaw1: yaw, awake1: 1, arc });
  };

  // Na cama → cesto
  hold(SLEEP);
  pose(1, 1.4);
  walk(BED_EDGE);
  hold(0.6); // olha pra baixo antes de pular
  jump(FLOOR_LAND, 0.12, 1.1);
  walk(BASKET_SIDE);
  jump(BASKET, 0.12, 0.9);
  turn(yaw, Math.PI * 2); // voltinha antes de deitar
  turn(FACE_CAMERA);
  pose(0, 1.2);
  // No cesto → cama
  hold(SLEEP);
  pose(1, 1.4);
  jump(BASKET_SIDE, 0.1, 0.9);
  walk([BED_EDGE[0], 0, 0.15]);
  jump(BED_EDGE, 0.18, 1.2);
  walk(BED_SPOT);
  turn(FACE_CAMERA, Math.PI * 2);
  pose(0, 1.2);

  // A última volta termina em FACE_CAMERA + 2π: mesmo ângulo do início, o ciclo emenda sem pulo.
  const total = segs.reduce((a, s) => a + s.dur, 0);
  return { segs, total };
}

const { segs, total } = buildRoutine();

/**
 * Rotina da gatinha: dorme na cama, acorda, anda até a beirada, pula pro chão e vai pro cesto,
 * dorme lá e depois volta pra cama. Repete em ciclo. Coordenadas do quarto.
 */
export function CatLife() {
  const reduced = useReducedMotion();
  const group = useRef<Group>(null);
  const motion = useRef<CatMotion>({ awake: 0, walk: 0, phase: 0 });
  const time = useRef(SLEEP - 8); // primeira descida ~8 s depois de abrir

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const delta = Math.min(dt, 0.05);
    if (!reduced) time.current = (time.current + delta) % total;
    const t = reduced ? 0 : time.current;

    // Acha o segmento atual.
    let i = 0;
    let start = 0;
    while (i < segs.length - 1 && start + segs[i].dur <= t) start += segs[i++].dur;
    const s = segs[i];
    const u = Math.min(1, (t - start) / s.dur);
    const m = motion.current;

    let x = s.from[0];
    let y = s.from[1];
    let z = s.from[2];
    let yaw = s.yaw0;
    let walk = 0;
    let sx = 1;
    let sy = 1;

    switch (s.kind) {
      case "pose": {
        const e = smooth(0, 1, u);
        m.awake = lerp(s.awake0, s.awake1, e);
        // Espreguiçada ao acordar: estica e volta.
        if (s.awake1 > s.awake0) sx = 1 + 0.12 * Math.sin(Math.PI * u);
        break;
      }
      case "turn":
        yaw = lerp(s.yaw0, s.yaw1, smooth(0, 1, u));
        walk = 0.6;
        break;
      case "walk":
        x = lerp(s.from[0], s.to[0], u);
        y = lerp(s.from[1], s.to[1], u);
        z = lerp(s.from[2], s.to[2], u);
        walk = 1;
        break;
      case "jump": {
        // 0–0.25: agacha · 0.25–0.85: voo em arco (esticada) · 0.85–1: amortece a queda.
        const f = smooth(0, 1, (u - 0.25) / 0.6);
        x = lerp(s.from[0], s.to[0], f);
        z = lerp(s.from[2], s.to[2], f);
        y = lerp(s.from[1], s.to[1], f) + (s.arc ?? 0.1) * 4 * f * (1 - f);
        if (u < 0.25) sy = 1 - 0.18 * Math.sin((Math.PI * u) / 0.25);
        else if (u < 0.85) {
          const k = Math.sin((Math.PI * (u - 0.25)) / 0.6);
          sy = 1 + 0.1 * k;
          sx = 1 + 0.12 * k;
        } else sy = 1 - 0.15 * Math.sin((Math.PI * (u - 0.85)) / 0.15);
        break;
      }
      default:
        break;
    }
    if (s.kind !== "pose") m.awake = s.awake1;
    if (s.kind === "hold") m.awake = s.awake0;

    m.walk += (walk - m.walk) * Math.min(1, delta * 10);
    if (walk > 0 || Math.abs(Math.sin(m.phase)) > 0.1) m.phase += delta * STEP_RATE;

    g.position.set(x, y, z);
    g.rotation.y = yaw;
    g.scale.set(sx, sy, 1);
  });

  return (
    <group ref={group} position={[...BED_SPOT]} rotation={[0, FACE_CAMERA, 0]}>
      <Cat motion={motion} />
    </group>
  );
}
