import { RoundedBox } from "@react-three/drei";
import { C, DESK_H } from "@/components/scene/constants";

const T = 0.025; // espessura do tampo
export const D = 0.6; // profundidade das duas alas
export const LONG = 1.6; // ala da parede do fundo (eixo x)
export const SIDE = 1.3; // ala da parede esquerda (eixo z), começa onde a ala longa termina
const TUBE = 0.03;

function Leg({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={[position[0], (DESK_H - T) / 2, position[2]]} castShadow>
      <boxGeometry args={[TUBE, DESK_H - T, TUBE]} />
      <meshStandardMaterial color={C.metal} metalness={0.6} roughness={0.4} />
    </mesh>
  );
}

function Bar({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={C.metal} metalness={0.6} roughness={0.4} />
    </mesh>
  );
}

/**
 * Mesa em L preta. Origem = canto interno das paredes (fundo-esquerda).
 * Ala longa ao longo de +x, ala lateral ao longo de +z.
 */
export function LDesk() {
  const top = DESK_H - T / 2;
  const legY = 0.04;
  return (
    <group>
      <RoundedBox args={[LONG, T, D]} radius={0.008} position={[LONG / 2, top, D / 2]} castShadow receiveShadow>
        <meshStandardMaterial color={C.desk} roughness={0.75} />
      </RoundedBox>
      <RoundedBox args={[D, T, SIDE]} radius={0.008} position={[D / 2, top, D + SIDE / 2 - 0.001]} castShadow receiveShadow>
        <meshStandardMaterial color={C.desk} roughness={0.75} />
      </RoundedBox>

      {/* Quadro de pés na ponta da ala longa */}
      <Leg position={[LONG - 0.04, 0, 0.04]} />
      <Leg position={[LONG - 0.04, 0, D - 0.04]} />
      <Bar position={[LONG - 0.04, legY, D / 2]} size={[TUBE, TUBE, D - 0.08]} />
      {/* Quadro de pés na ponta da ala lateral */}
      <Leg position={[0.04, 0, D + SIDE - 0.04]} />
      <Leg position={[D - 0.04, 0, D + SIDE - 0.04]} />
      <Bar position={[D / 2, legY, D + SIDE - 0.04]} size={[D - 0.08, TUBE, TUBE]} />
      {/* Canto */}
      <Leg position={[0.04, 0, 0.04]} />
      <Leg position={[D - 0.04, 0, D - 0.04]} />
      {/* Travessas sob o tampo */}
      <Bar position={[LONG / 2, DESK_H - T - 0.03, 0.04]} size={[LONG - 0.08, 0.05, TUBE]} />
      <Bar position={[0.04, DESK_H - T - 0.03, (D + SIDE) / 2]} size={[TUBE, 0.05, D + SIDE - 0.08]} />
    </group>
  );
}
