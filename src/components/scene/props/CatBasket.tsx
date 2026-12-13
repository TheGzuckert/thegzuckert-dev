import { useMemo } from "react";
import { DoubleSide, Vector2 } from "three";

// Perfil (raio, altura) do cesto de vime: fundo reto, borda grossa arredondada.
const PROFILE = [
  [0, 0],
  [0.2, 0],
  [0.24, 0.04],
  [0.25, 0.1],
  [0.245, 0.13],
] as const;

/** Cesto de vime da gata com almofada e bolinha de lã. Origem = chão, centro. */
export function CatBasket() {
  const profile = useMemo(() => PROFILE.map(([r, y]) => new Vector2(r, y)), []);
  return (
    <group>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 48]} />
        <meshStandardMaterial color="#9a7349" roughness={0.9} side={DoubleSide} />
      </mesh>
      {/* Trama do vime */}
      {[0.03, 0.06, 0.09].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.244 + y * 0.05, 0.006, 8, 64]} />
          <meshStandardMaterial color="#7d5b38" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 0.133, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.245, 0.02, 12, 64]} />
        <meshStandardMaterial color="#a67d50" roughness={0.9} />
      </mesh>
      {/* Almofada */}
      <mesh position={[0, 0.05, 0]} scale={[1, 0.3, 1]} receiveShadow>
        <sphereGeometry args={[0.21, 40, 20]} />
        <meshStandardMaterial color="#d9a7a0" roughness={1} />
      </mesh>
      {/* Bolinha de lã */}
      <group position={[0.3, 0.045, 0.12]}>
        <mesh castShadow>
          <sphereGeometry args={[0.045, 32, 20]} />
          <meshStandardMaterial color="#e07a8a" roughness={1} />
        </mesh>
        {[0, 1.1, 2.2].map((r) => (
          <mesh key={r} rotation={[r, r * 0.7, 0]}>
            <torusGeometry args={[0.045, 0.003, 6, 40]} />
            <meshStandardMaterial color="#c9606f" roughness={1} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
