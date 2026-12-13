import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide, Vector2, type MeshStandardMaterial, type PointLight } from "three";
import { C } from "@/components/scene/constants";
import { useFade, useLight } from "@/components/scene/lightsStore";

// Perfil (raio, altura) da base de cerâmica: bojo arredondado afinando no gargalo.
const BASE = [
  [0, 0],
  [0.045, 0],
  [0.062, 0.03],
  [0.066, 0.075],
  [0.05, 0.12],
  [0.022, 0.15],
  [0.016, 0.165],
  [0, 0.165],
] as const;

const CERAMIC = "#6f7f86"; // azul-acinzentado fosco
const SHADE = "#e6d8bf"; // tecido creme
const WARM = "#ffc98a";

/** Abajur de criado-mudo: base de cerâmica, haste curta e cúpula de tecido. Origem = tampo do móvel. */
export function BedsideLamp() {
  const profile = useMemo(() => BASE.map(([r, y]) => new Vector2(r, y)), []);
  const fade = useFade(useLight("bedLamp") ? 1 : 0);
  const shade = useRef<MeshStandardMaterial>(null);
  const bulb = useRef<MeshStandardMaterial>(null);
  const light = useRef<PointLight>(null);

  useFrame(() => {
    const f = fade.current;
    if (shade.current) shade.current.emissiveIntensity = 0.55 * f;
    if (bulb.current) bulb.current.emissiveIntensity = 2 * f;
    if (light.current) light.current.intensity = 0.8 * f;
  });

  return (
    <group>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 40]} />
        <meshStandardMaterial color={CERAMIC} roughness={0.4} />
      </mesh>
      {/* Haste */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.08, 10]} />
        <meshStandardMaterial color={C.metal} metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Lâmpada */}
      <mesh position={[0, 0.245, 0]}>
        <sphereGeometry args={[0.02, 16, 12]} />
        <meshStandardMaterial ref={bulb} color="#fff1d6" emissive={WARM} emissiveIntensity={2} toneMapped={false} />
      </mesh>
      {/* Cúpula de tecido, aberta em cima e embaixo */}
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.1, 0.13, 40, 1, true]} />
        <meshStandardMaterial ref={shade} color={SHADE} roughness={1} side={DoubleSide} emissive="#ffb066" emissiveIntensity={0.55} />
      </mesh>
      <pointLight ref={light} color={WARM} intensity={0.8} distance={1.4} decay={1.6} position={[0, 0.22, 0.02]} />
    </group>
  );
}
