"use client";

import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import type { PerspectiveCamera } from "three";
import { Lights } from "@/components/scene/Lights";
import { Room, type SectionId } from "@/components/scene/Room";
import { CameraControls } from "@/components/scene/CameraControls";

const FOV = 40; // vertical, em telas mais largas que altas

/**
 * Em telas mais altas que largas (celular), abre o FOV vertical para manter a mesma largura
 * horizontal de quarto — senão as laterais ficam cortadas.
 */
function ResponsiveFov() {
  const get = useThree((s) => s.get);
  const { width, height } = useThree((s) => s.size);
  useEffect(() => {
    const camera = get().camera as PerspectiveCamera;
    const aspect = width / height;
    const half = (FOV / 2) * (Math.PI / 180);
    camera.fov = aspect >= 1 ? FOV : (2 * Math.atan(Math.tan(half) / aspect) * 180) / Math.PI;
    camera.updateProjectionMatrix();
  }, [get, width, height]);
  return null;
}

export default function Scene({ onOpen }: { onOpen: (id: SectionId) => void }) {
  return (
    <Canvas shadows camera={{ position: [5.5, 4.5, 5.5], fov: FOV }} dpr={[1, 2]}>
      <color attach="background" args={["#111112"]} />
      <ResponsiveFov />
      <Lights />
      <Room onOpen={onOpen} />
      <CameraControls />
    </Canvas>
  );
}
