"use client";

import { useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { useCursor } from "@react-three/drei";
import type { Group } from "three";

type Props = {
  children: ReactNode;
  onClick: () => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Escala no hover (1 = sem pulo, para peças cuja origem fica longe do centro). */
  hoverScale?: number;
};

/** Envolve qualquer objeto da cena: cursor de "mãozinha" + leve pulo no hover. */
export function Clickable({ children, onClick, position, rotation, hoverScale = 1.06 }: Props) {
  const ref = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = hovered ? hoverScale : 1;
    const s = ref.current.scale.x + (target - ref.current.scale.x) * Math.min(1, delta * 12);
    ref.current.scale.setScalar(s);
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {children}
    </group>
  );
}
