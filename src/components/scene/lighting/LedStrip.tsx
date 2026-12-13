import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MeshStandardMaterial, PointLight } from "three";
import { C, DESK_H } from "@/components/scene/constants";
import { D, LONG, SIDE } from "@/components/scene/furniture/LDesk";
import { useFade, useLight } from "@/components/scene/lightsStore";

const Y = DESK_H - 0.035; // logo abaixo do tampo
const WALL = 0.015; // encostada na parede
const GAP = 0.05;

const strip = { color: C.led, emissive: C.led, emissiveIntensity: 3, toneMapped: false } as const;

// Pontos de luz ao longo da fita: [x, z] na origem do L (canto das paredes).
const GLOW: [number, number][] = [
  [0.45, 0.12],
  [0.95, 0.12],
  [1.45, 0.12],
  [0.12, 0.9],
  [0.12, 1.5],
];

/** Fita LED âmbar sob a borda traseira das duas alas da mesa em L. Mesma origem da LDesk. */
export function LedStrip() {
  const long = LONG - GAP * 2;
  const side = D + SIDE - GAP * 2;
  const fade = useFade(useLight("ledStrip") ? 1 : 0);
  const mats = useRef<(MeshStandardMaterial | null)[]>([]);
  const lights = useRef<(PointLight | null)[]>([]);
  useFrame(() => {
    mats.current.forEach((m) => m && (m.emissiveIntensity = 3 * fade.current));
    lights.current.forEach((l) => l && (l.intensity = 0.9 * fade.current));
  });
  return (
    <group>
      <mesh position={[GAP + long / 2, Y, WALL]}>
        <boxGeometry args={[long, 0.008, 0.01]} />
        <meshStandardMaterial ref={(m) => { mats.current[0] = m; }} {...strip} />
      </mesh>
      <mesh position={[WALL, Y, GAP + side / 2]}>
        <boxGeometry args={[0.01, 0.008, side]} />
        <meshStandardMaterial ref={(m) => { mats.current[1] = m; }} {...strip} />
      </mesh>
      {/* Área de clique invisível, mais grossa que a fita */}
      <mesh position={[GAP + long / 2, Y, 0.06]}>
        <boxGeometry args={[long, 0.08, 0.12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh position={[0.06, Y, GAP + side / 2]}>
        <boxGeometry args={[0.12, 0.08, side]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {GLOW.map(([x, z], i) => (
        <pointLight
          key={`${x}-${z}`}
          ref={(l) => {
            lights.current[i] = l;
          }}
          color={C.led} intensity={0.9} distance={1.4} decay={2} position={[x, Y - 0.05, z]} />
      ))}
    </group>
  );
}
