import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Cockatiel, type BirdMotion } from "@/components/scene/props/Cockatiel";

// Área do edredom onde ela passeia (coordenadas da cama): perto do pé, longe da rota da gata.
const AREA = { x: [-0.05, 0.55], z: [0.45, 0.88] } as const;
const SURFACE_Y = 0.57;
const START = { x: 0.38, z: 0.86, yaw: 1.05 };
const SPEED = 0.12; // m/s
const HOP_RATE = 13; // rad/s da fase dos pulinhos
const TURN_RATE = 5;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
/** Diferença de ângulo em (-π, π]. */
const angleDiff = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/**
 * Calopsita passeando pelo pé da cama: escolhe um ponto, vira, vai aos pulinhos, para um pouco
 * (às vezes dá uma bicadinha no edredom) e repete. Origem = superfície da cama (grupo da cama).
 */
export function BirdWander() {
  const reduced = useReducedMotion();
  const group = useRef<Group>(null);
  const motion = useRef<BirdMotion>({ walking: 0, phase: 0, peck: 0 });
  const s = useRef({
    x: START.x,
    z: START.z,
    yaw: START.yaw,
    mode: "idle" as "idle" | "walk",
    timer: 4,
    tx: START.x,
    tz: START.z,
    peckAt: -1, // instante (no timer do idle) em que bica; -1 = sem bicada
  });

  useFrame((_, dt) => {
    const g = group.current;
    const m = motion.current;
    if (!g) return;
    if (reduced) {
      m.walking = 0;
      m.peck = 0;
      return;
    }
    const delta = Math.min(dt, 0.05);
    const st = s.current;

    let walkTarget = 0;
    let peckTarget = 0;
    if (st.mode === "idle") {
      st.timer -= delta;
      if (st.peckAt >= 0 && st.timer < st.peckAt && st.timer > st.peckAt - 0.5) peckTarget = 1;
      if (st.timer <= 0) {
        st.mode = "walk";
        st.tx = rand(AREA.x[0], AREA.x[1]);
        st.tz = rand(AREA.z[0], AREA.z[1]);
      }
    } else {
      const dx = st.tx - st.x;
      const dz = st.tz - st.z;
      const dist = Math.hypot(dx, dz);
      const want = Math.atan2(dx, dz); // frente do modelo = +z
      const turn = angleDiff(st.yaw, want);
      st.yaw += turn * Math.min(1, delta * TURN_RATE);
      walkTarget = 1;
      if (Math.abs(turn) < 0.35) {
        const step = Math.min(dist, SPEED * delta);
        st.x += (dx / (dist || 1)) * step;
        st.z += (dz / (dist || 1)) * step;
      }
      if (dist < 0.005) {
        st.mode = "idle";
        st.timer = rand(2, 6);
        st.peckAt = Math.random() < 0.6 ? rand(0.6, st.timer - 0.2) : -1;
      }
    }

    m.walking += (walkTarget - m.walking) * Math.min(1, delta * 8);
    m.peck += (peckTarget - m.peck) * Math.min(1, delta * 10);
    // Termina o pulinho no chão em vez de congelar no ar.
    if (walkTarget || Math.abs(Math.sin(m.phase)) > 0.05) m.phase += delta * HOP_RATE;

    g.position.set(st.x, SURFACE_Y, st.z);
    g.rotation.y = st.yaw;
  });

  return (
    <group ref={group} position={[START.x, SURFACE_Y, START.z]} rotation={[0, START.yaw, 0]} scale={1.2}>
      <Cockatiel motion={motion} />
    </group>
  );
}
