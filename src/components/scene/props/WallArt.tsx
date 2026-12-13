import { C } from "@/components/scene/constants";

/** Quadro de parede com arte monocromática: anel fino + linha em âmbar. */
export function WallArt() {
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[0.9, 0.6, 0.03]} />
        <meshStandardMaterial color="#0f0f10" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[0.84, 0.54]} />
        <meshStandardMaterial color="#1a1a1c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.03, 0.017]}>
        <ringGeometry args={[0.135, 0.142, 64]} />
        <meshStandardMaterial color={C.led} emissive={C.led} emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, -0.17, 0.017]}>
        <planeGeometry args={[0.5, 0.004]} />
        <meshStandardMaterial color={C.led} emissive={C.led} emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}
