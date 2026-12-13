import { RoundedBox } from "@react-three/drei";

/** Pufe redondo de tricô (gomos) com acabamento arredondado. Origem = chão, centro. */
export function Pouf({ color = "#c9a24a" }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 0.17, 0]} scale={[1, 0.72, 1]} castShadow receiveShadow>
        <sphereGeometry args={[0.24, 48, 32]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      {/* Gomos do tricô */}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[0, 0.17, 0]} rotation={[0, (i / 12) * Math.PI, 0]} scale={[1, 0.72, 1]}>
          <torusGeometry args={[0.241, 0.006, 8, 64]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/** Almofada de chão quadrada e fofinha. Origem = chão, centro. */
export function FloorCushion({ color = "#5b4a6b" }: { color?: string }) {
  return (
    <RoundedBox args={[0.42, 0.1, 0.42]} radius={0.045} smoothness={5} position={[0, 0.05, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={1} />
    </RoundedBox>
  );
}
