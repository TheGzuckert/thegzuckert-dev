import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { C } from "@/components/scene/constants";

const R = 0.14;

/** Relógio de parede que marca a hora real. Origem = centro, encostado na parede; mostrador em +z. */
export function WallClock() {
  const hour = useRef<Group>(null);
  const minute = useRef<Group>(null);

  useFrame(() => {
    const now = new Date();
    const m = now.getMinutes() + now.getSeconds() / 60;
    const h = (now.getHours() % 12) + m / 60;
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2;
  });

  return (
    <group>
      <mesh position={[0, 0, 0.012]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[R, R, 0.024, 48]} />
        <meshStandardMaterial color="#efe9dc" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.022]}>
        <torusGeometry args={[R, 0.014, 12, 48]} />
        <meshStandardMaterial color={C.wood} roughness={0.6} />
      </mesh>
      {/* Marcas das horas */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * R * 0.8, Math.cos(a) * R * 0.8, 0.025]} rotation={[0, 0, -a]}>
            <boxGeometry args={[0.006, i % 3 ? 0.012 : 0.022, 0.002]} />
            <meshStandardMaterial color="#2a2a2c" />
          </mesh>
        );
      })}
      <group ref={hour} position={[0, 0, 0.028]}>
        <mesh position={[0, R * 0.25, 0]}>
          <boxGeometry args={[0.01, R * 0.5, 0.003]} />
          <meshStandardMaterial color="#2a2a2c" />
        </mesh>
      </group>
      <group ref={minute} position={[0, 0, 0.031]}>
        <mesh position={[0, R * 0.36, 0]}>
          <boxGeometry args={[0.006, R * 0.72, 0.003]} />
          <meshStandardMaterial color="#2a2a2c" />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.034]}>
        <cylinderGeometry args={[0.008, 0.008, 0.004, 16]} />
        <meshStandardMaterial color={C.led} />
      </mesh>
    </group>
  );
}
