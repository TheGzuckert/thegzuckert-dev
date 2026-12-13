import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, DoubleSide, Vector3, type MeshStandardMaterial, type PointLight } from "three";
import { C } from "@/components/scene/constants";
import { useFade, useLight } from "@/components/scene/lightsStore";

const REACH = 0.55; // quanto o arco avança para a frente (+z)
const TOP = 1.65;

/** Luminária de chão em arco, cúpula pendendo à frente. Origem = centro da base; o arco avança em +z. */
export function FloorLamp() {
  const fade = useFade(useLight("floorLamp") ? 1 : 0);
  const bulb = useRef<MeshStandardMaterial>(null);
  const light = useRef<PointLight>(null);
  useFrame(() => {
    if (bulb.current) bulb.current.emissiveIntensity = 2.5 * fade.current;
    if (light.current) light.current.intensity = 1.4 * fade.current;
  });
  const arc = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(0, 0.03, 0),
        new Vector3(0, 1.1, 0),
        new Vector3(0, TOP - 0.05, REACH * 0.35),
        new Vector3(0, TOP, REACH * 0.75),
        new Vector3(0, TOP - 0.12, REACH),
      ]),
    [],
  );
  const head = arc.getPoint(1);
  return (
    <group>
      <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.13, 0.14, 0.03, 40]} />
        <meshStandardMaterial color="#1c1c1e" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh castShadow>
        <tubeGeometry args={[arc, 64, 0.012, 12, false]} />
        <meshStandardMaterial color={C.metal} metalness={0.6} roughness={0.35} />
      </mesh>
      <group position={[head.x, head.y - 0.08, head.z]}>
        <mesh castShadow>
          <sphereGeometry args={[0.12, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={C.shade} roughness={0.9} side={DoubleSide} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[0.035, 20, 14]} />
          <meshStandardMaterial ref={bulb} color="#fff1d6" emissive="#ffc98a" emissiveIntensity={2.5} toneMapped={false} />
        </mesh>
        <pointLight ref={light} color="#ffc98a" intensity={1.4} distance={2.6} decay={1.6} position={[0, -0.03, 0]} />
      </group>
    </group>
  );
}
