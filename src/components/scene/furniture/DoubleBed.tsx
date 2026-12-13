import { useMemo } from "react";
import { BoxGeometry } from "three";
import { RoundedBox } from "@react-three/drei";
import { C } from "@/components/scene/constants";

const W = 1.38; // casal padrão
const L = 1.88;
const MATTRESS_TOP = 0.52;
const DUVET_TOP = 0.57;
const DUVET_Z = 0.25; // centro do edredom (deixa a cabeceira à mostra)
const DUVET_L = L - 0.5; // termina rente ao pé da cama (z = L/2)
const DROP = 0.2; // quanto o edredom cai pelas laterais (sem passar da base)
const SIDE_T = 0.022; // espessura do caimento

/**
 * Travesseiro: caixa subdividida "estufada" — grossa no centro, fina nas bordas,
 * com as laterais levemente côncavas como fronha cheia de verdade.
 */
function usePillowGeometry() {
  return useMemo(() => {
    const geo = new BoxGeometry(1, 1, 1, 24, 8, 16);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const u = Math.min(1, Math.abs(x * 2));
      const w = Math.min(1, Math.abs(z * 2));
      const puff = Math.sqrt(1 - u * u) * Math.sqrt(1 - w * w);
      pos.setXYZ(
        i,
        x * (1 - 0.07 * (1 - w * w)),
        y * (0.1 + 0.9 * Math.pow(puff, 0.55)),
        z * (1 - 0.1 * (1 - u * u)),
      );
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
}

/** Cama de casal. Origem = chão, centro; cabeceira em -z (encostar na parede). */
export function DoubleBed() {
  const back = -L / 2;
  const pillow = usePillowGeometry();
  return (
    <group>
      {/* Base box */}
      <RoundedBox args={[W, 0.3, L]} radius={0.02} smoothness={2} position={[0, 0.15, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={C.fabric} roughness={0.95} />
      </RoundedBox>
      {/* Colchão */}
      <RoundedBox args={[W - 0.02, 0.22, L - 0.02]} radius={0.05} smoothness={3} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={C.sheet} roughness={0.9} />
      </RoundedBox>
      {/* Edredom: tampo + caimento nas laterais e no pé */}
      <RoundedBox
        args={[W + 0.02, DUVET_TOP - MATTRESS_TOP + 0.02, DUVET_L]}
        radius={0.03}
        smoothness={3}
        position={[0, (DUVET_TOP + MATTRESS_TOP - 0.02) / 2, DUVET_Z]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={C.duvet} roughness={1} />
      </RoundedBox>
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[SIDE_T, DROP, DUVET_L - 0.02]}
          radius={0.01}
          smoothness={3}
          position={[side * (W / 2 + SIDE_T / 2 - 0.004), DUVET_TOP - DROP / 2 - 0.01, DUVET_Z]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={C.duvet} roughness={1} />
        </RoundedBox>
      ))}
      <RoundedBox
        args={[W + 0.02, DROP, SIDE_T]}
        radius={0.01}
        smoothness={3}
        position={[0, DUVET_TOP - DROP / 2 - 0.01, DUVET_Z + DUVET_L / 2 - SIDE_T / 2 + 0.004]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={C.duvet} roughness={1} />
      </RoundedBox>
      {/* Dobra do lençol sobre o edredom */}
      <RoundedBox args={[W + 0.03, 0.085, 0.2]} radius={0.04} smoothness={4} position={[0, 0.555, back + 0.6]} castShadow>
        <meshStandardMaterial color="#4a4a50" roughness={1} />
      </RoundedBox>
      {/* Travesseiros: apoiados no colchão, borda de trás levantada contra a cabeceira */}
      {[
        [-0.33, 0.04],
        [0.33, -0.05],
      ].map(([x, ry]) => (
        <mesh
          key={x}
          geometry={pillow}
          scale={[0.62, 0.17, 0.4]}
          position={[x, MATTRESS_TOP + 0.075, back + 0.23]}
          rotation={[0.18, ry, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={C.pillow} roughness={1} />
        </mesh>
      ))}
      {/* Cabeceira estofada */}
      <RoundedBox args={[W + 0.12, 0.95, 0.08]} radius={0.035} smoothness={4} position={[0, 0.6, back - 0.04]} castShadow receiveShadow>
        <meshStandardMaterial color={C.headboard} roughness={1} />
      </RoundedBox>
    </group>
  );
}

/** Criado-mudo claro com gaveta. Origem = chão, frente em +z. */
export function Nightstand() {
  return (
    <group>
      <RoundedBox args={[0.42, 0.48, 0.38]} radius={0.015} smoothness={2} position={[0, 0.24, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={C.nightstand} roughness={0.7} />
      </RoundedBox>
      <mesh position={[0, 0.33, 0.191]}>
        <planeGeometry args={[0.36, 0.003]} />
        <meshStandardMaterial color="#2a2a2d" />
      </mesh>
      <mesh position={[0, 0.39, 0.195]}>
        <boxGeometry args={[0.08, 0.012, 0.012]} />
        <meshStandardMaterial color={C.wood} />
      </mesh>
    </group>
  );
}
