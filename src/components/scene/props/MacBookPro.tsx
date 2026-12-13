import { RoundedBox } from "@react-three/drei";
import { C } from "@/components/scene/constants";
import { useLiveCodeTexture } from "@/components/scene/textures";

// MacBook Pro 14" (M4): 31,26 x 22,12 x 1,55 cm
const W = 0.3126;
const D = 0.2212;
const H = 0.0155;
const LID = 0.006;
const OPEN = (112 * Math.PI) / 180;

const aluminium = { color: C.spaceBlack, metalness: 0.7, roughness: 0.35 } as const;

/** Origem = centro da base no tampo da mesa. A tela fica de frente para +z. */
export function MacBookPro() {
  const code = useLiveCodeTexture(11);
  return (
    <group>
      <RoundedBox args={[W, H, D]} radius={0.005} smoothness={3} position={[0, H / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...aluminium} />
      </RoundedBox>
      {/* Bandeja do teclado */}
      <mesh position={[0, H + 0.0005, -0.035]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W - 0.04, 0.105]} />
        <meshStandardMaterial color="#0d0d0f" roughness={0.9} />
      </mesh>
      {/* Trackpad */}
      <mesh position={[0, H + 0.0005, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.15, 0.09]} />
        <meshStandardMaterial color="#38393c" metalness={0.5} roughness={0.25} />
      </mesh>

      {/* Tampa: gira na dobradiça (traseira da base) */}
      <group position={[0, H, -D / 2 + 0.003]} rotation={[-(OPEN - Math.PI / 2), 0, 0]}>
        <RoundedBox args={[W, D, LID]} radius={0.003} smoothness={3} position={[0, D / 2, -LID / 2]} castShadow>
          <meshStandardMaterial {...aluminium} />
        </RoundedBox>
        {/* Borda preta + tela */}
        <mesh position={[0, D / 2, 0.0003]}>
          <planeGeometry args={[W - 0.004, D - 0.004]} />
          <meshStandardMaterial color="#050506" roughness={0.3} />
        </mesh>
        <mesh position={[0, D / 2 - 0.002, 0.0006]}>
          <planeGeometry args={[W - 0.016, D - 0.02]} />
          <meshStandardMaterial map={code} emissiveMap={code} emissive="#ffffff" emissiveIntensity={0.9} toneMapped={false} />
        </mesh>
        {/* Notch */}
        <mesh position={[0, D - 0.0145, 0.0009]}>
          <planeGeometry args={[0.032, 0.007]} />
          <meshBasicMaterial color="#050506" />
        </mesh>
      </group>
    </group>
  );
}
