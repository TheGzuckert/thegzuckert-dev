import { C, DOOR, HALF, ROOM_H, ROOM_SIZE } from "@/components/scene/constants";

// Parede esquerda vai de z = -HALF-0.1 (encontra a do fundo) a HALF (borda da frente do piso), com o vão da porta no meio.
// As paredes descem até a base do piso (y = -FLOOR_T) para as pontas fecharem retas com ele.
const FLOOR_T = 0.1;
const L_START = -HALF - 0.1;
const L_END = HALF; // termina rente à frente do piso
const GAP_A = DOOR.z - DOOR.w / 2;
const GAP_B = DOOR.z + DOOR.w / 2;

/** Parede do fundo (z = -HALF) e parede esquerda (x = -HALF, com vão para a porta), com rodapé. */
export function Walls() {
  return (
    <group>
      <mesh position={[0, (ROOM_H - FLOOR_T) / 2, -HALF - 0.05]} receiveShadow>
        <boxGeometry args={[ROOM_SIZE, ROOM_H + FLOOR_T, 0.1]} />
        <meshStandardMaterial color={C.wall} roughness={0.95} />
      </mesh>
      {[
        [L_START, GAP_A, -FLOOR_T, ROOM_H],
        [GAP_B, L_END, -FLOOR_T, ROOM_H],
        [GAP_A, GAP_B, DOOR.h, ROOM_H], // verga acima da porta
      ].map(([z0, z1, y0, y1]) => (
        <mesh key={`${z0}-${y0}`} position={[-HALF - 0.05, (y0 + y1) / 2, (z0 + z1) / 2]} receiveShadow>
          <boxGeometry args={[0.1, y1 - y0, z1 - z0]} />
          <meshStandardMaterial color={C.wall} roughness={0.95} />
        </mesh>
      ))}
      {/* Rodapé */}
      <mesh position={[0, 0.04, -HALF + 0.006]}>
        <boxGeometry args={[ROOM_SIZE, 0.08, 0.012]} />
        <meshStandardMaterial color={C.baseboard} />
      </mesh>
      {[
        [-HALF, GAP_A],
        [GAP_B, HALF],
      ].map(([z0, z1]) => (
        <mesh key={z0} position={[-HALF + 0.006, 0.04, (z0 + z1) / 2]}>
          <boxGeometry args={[0.012, 0.08, z1 - z0]} />
          <meshStandardMaterial color={C.baseboard} />
        </mesh>
      ))}
    </group>
  );
}
