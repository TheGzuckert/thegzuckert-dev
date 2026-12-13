import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { AmbientLight, DirectionalLight, HemisphereLight } from "three";
import { useCurtainsOpen, useFade, useLitFraction } from "@/components/scene/lightsStore";

const DARK = 0.35; // quanto da luz geral sobra com tudo apagado
const MOON_CLOSED = 0.15; // quanto do luar passa pela cortina fechada

/** Iluminação geral do quarto + brilho das telas. Escurece com as luzes apagadas e o luar some com a cortina fechada. */
export function Lights() {
  const lit = useFade(DARK + (1 - DARK) * useLitFraction(), 4);
  const moon = useFade(useCurtainsOpen() ? 1 : MOON_CLOSED, 2.5);
  const ambient = useRef<AmbientLight>(null);
  const hemi = useRef<HemisphereLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const moonLight = useRef<DirectionalLight>(null);

  useFrame(() => {
    if (ambient.current) ambient.current.intensity = 0.55 * lit.current;
    if (hemi.current) hemi.current.intensity = 1.4 * lit.current;
    if (sun.current) sun.current.intensity = 1.1 * lit.current;
    if (moonLight.current) moonLight.current.intensity = 0.35 * moon.current;
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.55} />
      <hemisphereLight ref={hemi} args={["#8a8a96", "#2a2a2e", 1.4]} />
      <directionalLight
        ref={sun}
        position={[4, 6, 3]}
        intensity={1.1}
        color="#c9d4ff"
        castShadow
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      {/* Luar entrando pela janela da parede do fundo: frio e fraco, sem sombra nova */}
      <directionalLight ref={moonLight} position={[0, 2.2, -3.5]} intensity={0.35} color="#7d8fd6" />
      {/* Brilho das telas (monitor e MacBook) */}
      <pointLight position={[-1.45, 1.15, -0.8]} intensity={0.5} distance={1.8} color="#8fa8ff" />
      <pointLight position={[-0.98, 0.95, -1.5]} intensity={0.25} distance={1.2} color="#8fa8ff" />
    </>
  );
}
