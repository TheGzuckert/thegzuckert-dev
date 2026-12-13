import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MeshStandardMaterial, PointLight } from "three";
import { useFade, useLight } from "@/components/scene/lightsStore";

const GLOW = "#b06cff"; // roxo/rosa, contraponto ao âmbar da mesa

/** Fita LED roxa escondida atrás do topo da cabeceira, lavando a parede. Origem = centro do topo da cabeceira, encostado na parede. */
export function BedGlow({ width = 1.4 }: { width?: number }) {
  const fade = useFade(useLight("bedGlow") ? 1 : 0);
  const mat = useRef<MeshStandardMaterial>(null);
  const lights = useRef<(PointLight | null)[]>([]);
  useFrame(() => {
    if (mat.current) mat.current.emissiveIntensity = 3 * fade.current;
    lights.current.forEach((l) => l && (l.intensity = 0.6 * fade.current));
  });

  return (
    <group>
      <mesh>
        <boxGeometry args={[width, 0.008, 0.01]} />
        <meshStandardMaterial ref={mat} color={GLOW} emissive={GLOW} emissiveIntensity={3} toneMapped={false} />
      </mesh>
      {/* Área de clique invisível sobre a parede iluminada */}
      <mesh position={[0, 0.12, 0.01]}>
        <boxGeometry args={[width, 0.24, 0.02]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {[-width / 3, 0, width / 3].map((x, i) => (
        <pointLight
          key={x}
          ref={(l) => {
            lights.current[i] = l;
          }}
          color={GLOW}
          intensity={0.6}
          distance={1.3}
          decay={2}
          position={[x, 0.12, 0.06]}
        />
      ))}
    </group>
  );
}
