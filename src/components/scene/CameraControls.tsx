import { OrbitControls } from "@react-three/drei";

/**
 * Órbita em volta do quarto, só pelo lado "aberto" (sem ver atrás das paredes).
 * Sem zoom: o quarto vive dentro da página e a roda do mouse precisa continuar rolando o site.
 */
export function CameraControls() {
  return (
    <OrbitControls
      target={[0, 0.9, 0]}
      enablePan={false}
      enableZoom={false}
      enableDamping
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.3}
      minAzimuthAngle={0}
      maxAzimuthAngle={Math.PI / 2}
    />
  );
}
