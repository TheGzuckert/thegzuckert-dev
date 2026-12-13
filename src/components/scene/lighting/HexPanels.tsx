import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, CylinderGeometry, type MeshStandardMaterial, type PointLight } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useFade, useLight } from "@/components/scene/lightsStore";

const R = 0.14; // raio (vértice) de cada hexágono
const GAP = 0.012;
const DEPTH = 0.025;
const PERIOD = 3.5; // segundos por respiração
const WAVE = 5; // rad/m: a onda de brilho atravessa o painel no eixo x

// Mesmo tom da fita LED e da luminária: âmbar alternando com branco quente.
const AMBER = new Color("#ffb35c");
const WARM = new Color("#ffe2b8");

// Coordenadas axiais (q, r) de hex "ponta pra cima": favo horizontal e simétrico,
// 4 peças em cima e 3 encaixadas embaixo.
const CELLS: [number, number][] = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [0, 1],
  [1, 1],
  [2, 1],
];

function layout() {
  const s = R + GAP / 2;
  const pts = CELLS.map(([q, r]) => [Math.sqrt(3) * s * (q + r / 2), -1.5 * s * r] as const);
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return pts.map(([x, y]) => [x - cx, y - cy] as const);
}

const POSITIONS = layout();

/** Painel de hexágonos LED. Origem = centro do cluster encostado na parede; luz sai para +z. */
export function HexPanels() {
  const reduced = useReducedMotion();
  const mats = useRef<(MeshStandardMaterial | null)[]>([]);
  const light = useRef<PointLight>(null);
  const fade = useFade(useLight("hexPanels") ? 1 : 0);
  const geometry = useMemo(() => new CylinderGeometry(R, R, DEPTH, 6).rotateX(Math.PI / 2), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const f = fade.current;
    if (light.current) light.current.intensity = 0.6 * f;
    mats.current.forEach((m, i) => {
      if (!m) return;
      const x = POSITIONS[i][0];
      if (reduced) {
        m.emissive.copy(i % 2 ? WARM : AMBER);
        m.emissiveIntensity = f;
        return;
      }
      const breath = 0.5 + 0.5 * Math.sin((t / PERIOD) * Math.PI * 2 - x * WAVE);
      const mix = 0.5 + 0.5 * Math.sin((t / (PERIOD * 2.3)) * Math.PI * 2 - x * WAVE * 0.5);
      m.emissive.lerpColors(AMBER, WARM, mix);
      m.emissiveIntensity = (0.35 + 1.4 * breath) * f;
    });
  });

  return (
    <group>
      {POSITIONS.map(([x, y], i) => (
        <mesh key={i} geometry={geometry} position={[x, y, DEPTH / 2]}>
          <meshStandardMaterial
            ref={(m) => {
              mats.current[i] = m;
            }}
            color="#2a2118"
            emissive={AMBER}
            roughness={0.6}
            toneMapped={false}
          />
        </mesh>
      ))}
      <pointLight ref={light} color={AMBER} intensity={0.6} distance={1.6} decay={2} position={[0, 0, 0.35]} />
    </group>
  );
}
