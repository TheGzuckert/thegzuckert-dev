import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { RoundedBox } from "@react-three/drei";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useCurtainsOpen } from "@/components/scene/lightsStore";
import { smooth } from "@/components/scene/props/sculpt";
import { C } from "@/components/scene/constants";
import { useNightSkyTexture } from "@/components/scene/textures";

const W = 0.5; // vão da janela
const H = 0.78;
const FRAME = 0.035;
const CURTAIN = "#4d3f63"; // roxo acinzentado

const FOLDS = 6;
const ROD_Y = H / 2 + 0.11;
const CURTAIN_H = H + 0.32;
const OUTER = W / 2 + 0.11; // dobra presa na ponta do varão
const OPEN_STEP = 0.012; // dobras franzidas na lateral
// Profundidades (z) a partir da parede: a cortina corre inteira na frente do peitoril (que vai até 0.1)
// e atrás do varão, sem nenhuma peça se cruzando (era isso que fazia a cortina piscar).
const FOLD_Z = 0.13;
const PANEL_Z = 0.125;
const ROD_Z = 0.18;
const DROP = 0.014; // topo do tecido fica logo abaixo do varão, pendurado pelas argolas
const CLOSED_STEP = (OUTER + 0.015) / (FOLDS - 1); // espalhadas até passar 1,5 cm do centro
const DURATION = 1.2; // segundos para abrir/fechar
// Cada dobra persegue o progresso com uma "pressa" diferente: a da ponta é puxada direto,
// as de fora vêm atrasadas, como tecido sendo arrastado.
const FOLLOW_INNER = 30;
const FOLLOW_OUTER = 5;

/**
 * Cortina franzida que corre no varão: aberta fica amontoada na lateral; fechada as dobras se
 * espalham cobrindo metade do vão, com um painel de tecido entre elas. Balança um pouco ao parar.
 * `side` = -1 (esquerda) ou 1 (direita). Origem = varão.
 */
function Curtain({ side }: { side: 1 | -1 }) {
  const reduced = useReducedMotion();
  const open = useCurtainsOpen();
  const progress = useRef(open ? 0 : 1); // 0 = aberta, 1 = fechada
  const foldP = useRef<number[]>(Array(FOLDS).fill(open ? 0 : 1));
  const swing = useRef({ a: 0, w: 0 });
  const pivot = useRef<Group>(null);
  const folds = useRef<(Mesh | null)[]>([]);
  const panel = useRef<Mesh>(null);
  const rings = useRef<(Mesh | null)[]>([]);

  useFrame((_, dt) => {
    const delta = Math.min(dt, 0.05);
    const target = open ? 0 : 1;
    const prev = progress.current;
    const p = reduced ? target : prev + Math.sign(target - prev) * Math.min(Math.abs(target - prev), delta / DURATION);
    progress.current = p;

    // Mola: o movimento da cortina "empurra" o balanço, que decai sozinho.
    const sw = swing.current;
    if (reduced) {
      sw.a = 0;
      sw.w = 0;
    } else if (delta > 0) {
      const drive = ((p - prev) / delta) * side * 0.5;
      sw.w += (-40 * sw.a - 3 * sw.w + drive * 6) * delta;
      sw.a += sw.w * delta;
    }
    if (pivot.current) pivot.current.rotation.z = sw.a * 0.25;

    let inner = 0;
    let outer = 0;
    folds.current.forEach((m, i) => {
      if (!m) return;
      const k = FOLLOW_OUTER + ((FOLLOW_INNER - FOLLOW_OUTER) * i) / (FOLDS - 1);
      const f = reduced ? p : foldP.current[i] + (p - foldP.current[i]) * Math.min(1, delta * k);
      foldP.current[i] = f;
      const e = smooth(0, 1, f);
      const x = side * (OUTER - 0.01 - i * (OPEN_STEP + (CLOSED_STEP - OPEN_STEP) * e));
      m.position.x = x;
      m.position.z = FOLD_Z + (i % 2 ? 0.006 + 0.01 * e : 0);
      const ring = rings.current[i];
      if (ring) ring.position.x = x;
      m.scale.x = 1 + 1.6 * e; // pregas mais largas quando esticada
      if (i === 0) outer = x;
      if (i === FOLDS - 1) inner = x;
    });
    if (panel.current) {
      panel.current.position.x = (inner + outer) / 2;
      panel.current.scale.x = Math.max(0.001, Math.abs(outer - inner));
    }
  });

  return (
    <group ref={pivot} position={[side * (OUTER - 0.04), ROD_Y, 0]}>
      <group position={[-side * (OUTER - 0.04), 0, 0]}>
        {Array.from({ length: FOLDS }, (_, i) => (
          <mesh
            key={i}
            ref={(m) => {
              folds.current[i] = m;
            }}
            position={[0, -CURTAIN_H / 2 - DROP, FOLD_Z]}
            castShadow
          >
            <cylinderGeometry args={[0.014, 0.018, CURTAIN_H, 16]} />
            <meshStandardMaterial color={CURTAIN} roughness={1} />
          </mesh>
        ))}
        {/* Argolas no varão, uma por dobra */}
        {Array.from({ length: FOLDS }, (_, i) => (
          <mesh
            key={i}
            ref={(m) => {
              rings.current[i] = m;
            }}
            position={[0, 0, ROD_Z]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <torusGeometry args={[0.013, 0.0028, 8, 24]} />
            <meshStandardMaterial color={C.metal} metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        {/* Tecido entre as dobras */}
        <mesh ref={panel} position={[0, -CURTAIN_H / 2 - DROP, PANEL_Z]}>
          <boxGeometry args={[1, CURTAIN_H, 0.006]} />
          <meshStandardMaterial color={CURTAIN} roughness={1} />
        </mesh>
      </group>
    </group>
  );
}

/** Janela com céu noturno, moldura de madeira, peitoril e cortinas. Origem = centro do vão, encostado na parede; frente em +z. */
export function Window() {
  const sky = useNightSkyTexture();
  return (
    <group>
      {/* Céu (brilha sozinho: é "lá fora") */}
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={sky} toneMapped={false} />
      </mesh>
      {/* Moldura + travessas */}
      {[
        [0, H / 2 + FRAME / 2, W + FRAME * 2, FRAME],
        [0, -H / 2 - FRAME / 2, W + FRAME * 2, FRAME],
        [-W / 2 - FRAME / 2, 0, FRAME, H],
        [W / 2 + FRAME / 2, 0, FRAME, H],
        [0, 0.06, W, 0.018],
        [0, 0, 0.018, H],
      ].map(([x, y, w, h], i) => (
        <RoundedBox key={i} args={[w, h, 0.04]} radius={0.006} smoothness={2} position={[x, y, 0.02]} castShadow>
          <meshStandardMaterial color={C.wood} roughness={0.6} />
        </RoundedBox>
      ))}
      {/* Peitoril */}
      <RoundedBox args={[W + 0.16, 0.025, 0.1]} radius={0.008} smoothness={2} position={[0, -H / 2 - FRAME - 0.012, 0.05]} castShadow receiveShadow>
        <meshStandardMaterial color={C.wood} roughness={0.6} />
      </RoundedBox>
      {/* Varão com suportes até a parede + cortinas */}
      <mesh position={[0, ROD_Y, ROD_Z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, W + 0.4, 12]} />
        <meshStandardMaterial color={C.metal} metalness={0.6} roughness={0.4} />
      </mesh>
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * (W / 2 + 0.17), ROD_Y, ROD_Z / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.006, 0.006, ROD_Z, 8]} />
          <meshStandardMaterial color={C.metal} metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      <Curtain side={-1} />
      <Curtain side={1} />
    </group>
  );
}
