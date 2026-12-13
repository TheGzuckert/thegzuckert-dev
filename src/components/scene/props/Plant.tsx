import { useMemo } from "react";
import { Vector2 } from "three";

// Perfil do vaso (raio, altura) — barriga larga e gargalo com borda.
const VASE_PROFILE = [
  [0, 0],
  [0.042, 0],
  [0.058, 0.05],
  [0.056, 0.1],
  [0.036, 0.15],
  [0.034, 0.165],
  [0.044, 0.18],
  [0.041, 0.182],
  [0.03, 0.17],
] as const;

// Folhas de espada-de-são-jorge: [altura, inclinação em x, inclinação em z, giro em y]
const LEAVES = [
  [0.34, 0.05, -0.08, 0.2],
  [0.3, -0.25, 0.05, 1.1],
  [0.27, 0.32, 0.12, -0.6],
  [0.24, 0.1, 0.45, 0.4],
  [0.26, -0.1, -0.42, 2.2],
  [0.2, -0.38, -0.2, -1.5],
] as const;

/** Vaso branco esverdeado com espada-de-são-jorge. Origem = base do vaso. */
export function Plant() {
  const profile = useMemo(() => VASE_PROFILE.map(([r, y]) => new Vector2(r, y)), []);
  return (
    <group>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 40]} />
        <meshStandardMaterial color="#dcefe4" roughness={0.18} metalness={0.05} />
      </mesh>
      {LEAVES.map(([h, rx, rz, ry], i) => (
        <group key={i} position={[0, 0.16, 0]} rotation={[rx, ry, rz]}>
          <mesh position={[0, h / 2, 0]} scale={[1, 1, 0.18]} castShadow>
            <coneGeometry args={[0.024, h, 4]} />
            <meshStandardMaterial color={i % 2 ? "#3d6a37" : "#4f7d40"} roughness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
