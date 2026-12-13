import { RoundedBox } from "@react-three/drei";

/** Notebook fechado, deitado na mesa. Origem = centro da base. */
export function ClosedLaptop() {
  return (
    <group>
      <RoundedBox args={[0.34, 0.012, 0.235]} radius={0.004} smoothness={3} position={[0, 0.006, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#232326" roughness={0.55} />
      </RoundedBox>
      <RoundedBox args={[0.34, 0.006, 0.235]} radius={0.003} smoothness={3} position={[0, 0.0155, 0]} castShadow>
        <meshStandardMaterial color="#2a2a2e" roughness={0.45} metalness={0.3} />
      </RoundedBox>
    </group>
  );
}
