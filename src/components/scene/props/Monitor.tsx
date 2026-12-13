import { RoundedBox } from "@react-three/drei";
import { C } from "@/components/scene/constants";
import { useLiveCodeTexture } from "@/components/scene/textures";

const W = 0.615; // 27" 16:9
const H = 0.36;
const Y = 0.4; // centro da tela acima do tampo
const BACK = -0.14; // onde fica o poste do braço

const metal = { color: C.metal, metalness: 0.6, roughness: 0.35 } as const;

/** Monitor 27" em braço articulado. Origem = tampo da mesa abaixo da tela; tela olha para +z. */
export function Monitor() {
  const code = useLiveCodeTexture(3);
  return (
    <group>
      {/* Grampo + poste */}
      <mesh position={[0, 0.01, BACK]} castShadow>
        <boxGeometry args={[0.07, 0.02, 0.07]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <mesh position={[0, 0.23, BACK]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.44, 16]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      {/* Braço até as costas da tela */}
      <mesh position={[0, Y, (BACK - 0.03) / 2]} castShadow>
        <boxGeometry args={[0.035, 0.025, -BACK - 0.02]} />
        <meshStandardMaterial {...metal} />
      </mesh>

      <RoundedBox args={[W, H, 0.022]} radius={0.004} smoothness={3} position={[0, Y, 0]} castShadow>
        <meshStandardMaterial color="#111113" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, Y + 0.003, 0.0115]}>
        <planeGeometry args={[W - 0.014, H - 0.022]} />
        <meshStandardMaterial map={code} emissiveMap={code} emissive="#ffffff" emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
    </group>
  );
}
