import { C } from "@/components/scene/constants";

/** Tapete felpudo (0,75 × 1,5 m), centrado na origem do grupo. */
export function Rug() {
  return (
    <mesh position={[0, 0.006, 0]} receiveShadow>
      <boxGeometry args={[0.75, 0.012, 1.5]} />
      <meshStandardMaterial color={C.rug} roughness={1} />
    </mesh>
  );
}

/** Tapete redondo felpudo com aros concêntricos. Origem = chão, centro. */
export function RoundRug({ radius = 0.8 }: { radius?: number }) {
  return (
    <group>
      <mesh position={[0, 0.006, 0]} receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.012, 64]} />
        <meshStandardMaterial color="#2a2433" roughness={1} />
      </mesh>
      {[0.55, 0.85].map((k) => (
        <mesh key={k} position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[radius * k - 0.012, radius * k, 64]} />
          <meshStandardMaterial color="#4d3f63" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
