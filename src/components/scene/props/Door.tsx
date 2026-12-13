import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { C, DOOR } from "@/components/scene/constants";
import { useDoorOpen } from "@/components/scene/lightsStore";

const WALL_T = 0.1; // espessura da parede (o vão atravessa ela toda)
// Forro do batente: dentro do vão e 3 mm mais raso que a parede de cada lado, para nenhuma face
// ficar no mesmo plano da parede (era isso que fazia a borda da porta piscar).
const JAMB_D = WALL_T - 0.006;
const LEAF_T = 0.04;
const LEAF_W = DOOR.w - 0.05; // cabe entre os forros do batente
const LEAF_H = DOOR.h - 0.04; // folga embaixo (tapete) e abaixo do forro do topo
const OPEN_ANGLE = 1.65; // ~95°, para dentro do quarto
const LEAF = "#1b1b1e";
const PANEL = "#222226";
const TRIM = "#8f5733"; // madeira um tom abaixo de C.wood

const metal = { color: "#b9b4aa", metalness: 0.8, roughness: 0.3 } as const;

/** Maçaneta de alavanca + espelho, num dos lados da folha (side = 1 → face do quarto). */
function Handle({ side }: { side: 1 | -1 }) {
  return (
    <group position={[side * (LEAF_T / 2), 1.0, LEAF_W - 0.07]}>
      <mesh position={[side * 0.004, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.008, 24]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <mesh position={[side * 0.025, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.04, 12]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <mesh position={[side * 0.045, 0, -0.045]} rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.009, 0.09, 6, 12]} />
        <meshStandardMaterial {...metal} />
      </mesh>
    </group>
  );
}

/**
 * Porta da parede esquerda, com batente e guarnição; abre para o lado de fora da cena (o vazio).
 * Clicar abre/fecha (estado no lightsStore); ela gira para dentro do quarto na dobradiça do lado da mesa.
 * Origem = centro do vão no chão, rente à face interna da parede; frente (quarto) em +x, largura em z.
 */
export function Door() {
  const reduced = useReducedMotion();
  const open = useDoorOpen();
  const pivot = useRef<Group>(null);
  const spring = useRef({ a: 0, w: 0 });

  useFrame((_, dt) => {
    const delta = Math.min(dt, 0.05);
    const target = open ? OPEN_ANGLE : 0;
    const sp = spring.current;
    if (reduced) {
      sp.a = target;
      sp.w = 0;
    } else {
      // Mola levemente subamortecida: a porta "assenta" com um balancinho no fim.
      sp.w += (28 * (target - sp.a) - 8.5 * sp.w) * delta;
      sp.a += sp.w * delta;
      if (sp.a < 0) {
        sp.a = 0; // não atravessa o batente ao fechar
        sp.w = 0;
      }
    }
    if (pivot.current) pivot.current.rotation.y = sp.a;
  });

  const hw = DOOR.w / 2;
  return (
    <group>
      {/* Batente: forro das laterais e do topo do vão, atravessando a parede */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-WALL_T / 2, DOOR.h / 2, s * (hw - 0.01)]} receiveShadow>
          <boxGeometry args={[JAMB_D, DOOR.h, 0.02]} />
          <meshStandardMaterial color={TRIM} roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[-WALL_T / 2, DOOR.h - 0.01, 0]}>
        <boxGeometry args={[JAMB_D, 0.02, DOOR.w]} />
        <meshStandardMaterial color={TRIM} roughness={0.7} />
      </mesh>

      {/* Guarnição na face do quarto */}
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[0.02, DOOR.h + 0.07, 0.07]} radius={0.005} smoothness={2} position={[0.012, (DOOR.h + 0.07) / 2, s * (hw + 0.055)]} castShadow>
          <meshStandardMaterial color={C.wood} roughness={0.6} />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.02, 0.07, DOOR.w + 0.18]} radius={0.005} smoothness={2} position={[0.012, DOOR.h + 0.055, 0]} castShadow>
        <meshStandardMaterial color={C.wood} roughness={0.6} />
      </RoundedBox>

      {/* Folha: pivô na dobradiça (lado da mesa, z negativo), gira para +x */}
      <group ref={pivot} position={[-0.03, 0, -hw + 0.022]}>
        <RoundedBox args={[LEAF_T, LEAF_H, LEAF_W]} radius={0.006} smoothness={2} position={[0, LEAF_H / 2 + 0.015, LEAF_W / 2]} castShadow receiveShadow>
          <meshStandardMaterial color={LEAF} roughness={0.55} />
        </RoundedBox>
        {/* Almofadas (frisos) nas duas faces */}
        {[-1, 1].map((side) =>
          [
            [1.4, 0.9],
            [0.5, 0.65],
          ].map(([y, h]) => (
            <RoundedBox
              key={`${side}-${y}`}
              args={[0.008, h, LEAF_W - 0.2]}
              radius={0.003}
              smoothness={2}
              position={[side * (LEAF_T / 2 + 0.003), y, LEAF_W / 2]}
            >
              <meshStandardMaterial color={PANEL} roughness={0.5} />
            </RoundedBox>
          )),
        )}
        {/* Dobradiças */}
        {[0.25, 1.75].map((y) => (
          <mesh key={y} position={[0, y, -0.004]}>
            <cylinderGeometry args={[0.008, 0.008, 0.09, 12]} />
            <meshStandardMaterial {...metal} />
          </mesh>
        ))}
        <Handle side={1} />
        <Handle side={-1} />
      </group>
    </group>
  );
}
