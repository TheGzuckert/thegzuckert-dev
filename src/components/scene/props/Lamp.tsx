import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide, type MeshStandardMaterial, type PointLight } from "three";
import { C } from "@/components/scene/constants";
import { useFade, useLight } from "@/components/scene/lightsStore";

/** Luminária de mesa: base/haste de madeira, cúpula cônica bege. Origem = base no tampo. */
export function Lamp() {
  const fade = useFade(useLight("deskLamp") ? 1 : 0);
  const shade = useRef<MeshStandardMaterial>(null);
  const light = useRef<PointLight>(null);

  useFrame(() => {
    if (shade.current) shade.current.emissiveIntensity = 0.35 * fade.current;
    if (light.current) light.current.intensity = 1.0 * fade.current;
  });

  return (
    <group>
      <mesh position={[0, 0.008, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.06, 0.016, 32]} />
        <meshStandardMaterial color="#8a4424" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.022, 0.1, 20]} />
        <meshStandardMaterial color={C.wood} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.12, 0]} castShadow>
        <sphereGeometry args={[0.022, 20, 12]} />
        <meshStandardMaterial color={C.wood} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.215, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.075, 0.19, 32, 1, true]} />
        <meshStandardMaterial ref={shade} color={C.shade} roughness={1} side={DoubleSide} emissive="#ffb066" emissiveIntensity={0.35} />
      </mesh>
      <pointLight ref={light} color="#ffc98a" intensity={1.0} distance={1.8} decay={1.5} position={[0, 0.17, 0]} />
    </group>
  );
}
