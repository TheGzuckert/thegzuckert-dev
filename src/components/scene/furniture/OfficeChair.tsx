import { RoundedBox } from "@react-three/drei";
import { C } from "@/components/scene/constants";

const plastic = { color: "#18181a", roughness: 0.45 } as const;
const mesh = { color: C.mesh, roughness: 0.95 } as const;

/** Cadeira de escritório de tela preta com braços. Origem = chão; assento olha para +z. */
export function OfficeChair() {
  return (
    <group>
      {/* Base estrela */}
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0, 0.07, 0.15]} castShadow>
              <boxGeometry args={[0.04, 0.03, 0.3]} />
              <meshStandardMaterial {...plastic} />
            </mesh>
            <mesh position={[0, 0.025, 0.29]} castShadow>
              <sphereGeometry args={[0.025, 12, 8]} />
              <meshStandardMaterial {...plastic} />
            </mesh>
          </group>
        );
      })}
      {/* Pistão */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.03, 0.36, 16]} />
        <meshStandardMaterial color="#2a2a2d" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Assento */}
      <RoundedBox args={[0.5, 0.08, 0.48]} radius={0.03} smoothness={3} position={[0, 0.47, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...mesh} />
      </RoundedBox>
      {/* Encosto */}
      <mesh position={[0, 0.5, -0.24]} castShadow>
        <boxGeometry args={[0.06, 0.12, 0.03]} />
        <meshStandardMaterial {...plastic} />
      </mesh>
      <RoundedBox args={[0.46, 0.62, 0.05]} radius={0.025} smoothness={3} position={[0, 0.88, -0.27]} rotation={[-0.12, 0, 0]} castShadow>
        <meshStandardMaterial {...mesh} />
      </RoundedBox>
      {/* Braços */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.27, 0, 0]}>
          <mesh position={[0, 0.58, -0.05]} castShadow>
            <boxGeometry args={[0.03, 0.2, 0.04]} />
            <meshStandardMaterial {...plastic} />
          </mesh>
          <RoundedBox args={[0.07, 0.03, 0.26]} radius={0.012} smoothness={2} position={[0, 0.69, 0]} castShadow>
            <meshStandardMaterial {...plastic} />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}
