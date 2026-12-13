import { useEffect, useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { CylinderGeometry, Quaternion, Vector3, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C } from "@/components/scene/constants";

const W = 0.42; // largura (x)
const D = 0.34; // profundidade (z)
const H = 0.4; // altura da grade
const FEET = 0.025;
const TRAY_H = 0.028;
const Y0 = FEET + TRAY_H; // grade começa em cima da bandeja
const TOP = Y0 + H;
const STEP = 0.024; // espaçamento das barras
const R = 0.0018; // raio do arame
const WHITE = "#ece9e2";

// Portinha do teto (aberta): retângulo no teto, dobradiça na borda de trás.
const DOOR = { x0: 0.03, x1: 0.18, z0: -0.07, z1: 0.08 } as const;

const wire = { color: WHITE, roughness: 0.5, metalness: 0.1 } as const;
const Y = new Vector3(0, 1, 0);

type Seg = [number, number, number, number, number, number];

/** Une vários segmentos de arame (cilindros finos) numa geometria só: 1 draw call para a grade toda. */
function bars(segs: Seg[], r = R) {
  const geos: BufferGeometry[] = segs.map(([ax, ay, az, bx, by, bz]) => {
    const a = new Vector3(ax, ay, az);
    const b = new Vector3(bx, by, bz);
    const dir = b.clone().sub(a);
    const g = new CylinderGeometry(r, r, dir.length(), 5, 1);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(Y, dir.normalize()));
    const mid = a.add(b).multiplyScalar(0.5);
    g.translate(mid.x, mid.y, mid.z);
    return g;
  });
  const merged = mergeGeometries(geos)!;
  geos.forEach((g) => g.dispose());
  return merged;
}

/** Valores de a até b (inclusive) espaçados ~step. */
function range(a: number, b: number, step: number) {
  const n = Math.max(1, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}

function useCageGeometry() {
  return useMemo(() => {
    const s: Seg[] = [];
    const hw = W / 2;
    const hd = D / 2;
    // Barras verticais: frente/trás ao longo de x, laterais ao longo de z.
    for (const x of range(-hw, hw, STEP)) {
      s.push([x, Y0, hd, x, TOP, hd], [x, Y0, -hd, x, TOP, -hd]);
    }
    for (const z of range(-hd, hd, STEP).slice(1, -1)) {
      s.push([hw, Y0, z, hw, TOP, z], [-hw, Y0, z, -hw, TOP, z]);
    }
    // Anéis horizontais.
    for (const y of [Y0 + 0.004, Y0 + H * 0.5, TOP - 0.03, TOP]) {
      s.push([-hw, y, hd, hw, y, hd], [-hw, y, -hd, hw, y, -hd], [hw, y, -hd, hw, y, hd], [-hw, y, -hd, -hw, y, hd]);
    }
    // Teto: barras de frente pra trás, com o buraco da portinha aberta.
    for (const x of range(-hw, hw, STEP)) {
      if (x > DOOR.x0 && x < DOOR.x1) {
        s.push([x, TOP, -hd, x, TOP, DOOR.z0], [x, TOP, DOOR.z1, x, TOP, hd]);
      } else s.push([x, TOP, -hd, x, TOP, hd]);
    }
    // Travessas do teto (de lado a lado) e a emenda do meio.
    for (const z of [-hd * 0.5, DOOR.z0, DOOR.z1, hd * 0.5]) s.push([-hw, TOP, z, hw, TOP, z]);
    s.push([0, TOP + 0.002, -hd, 0, TOP + 0.002, hd]);
    // Laterais do buraco da portinha.
    s.push([DOOR.x0, TOP, DOOR.z0, DOOR.x0, TOP, DOOR.z1], [DOOR.x1, TOP, DOOR.z0, DOOR.x1, TOP, DOOR.z1]);
    // Pezinhos.
    for (const [x, z] of [
      [-hw, -hd],
      [hw, -hd],
      [-hw, hd],
      [hw, hd],
    ]) {
      s.push([x, 0, z, x, FEET + 0.002, z]);
    }
    return bars(s);
  }, []);
}

/** Grade da portinha do teto, no referencial da dobradiça (borda de trás); estende para +z. */
function useDoorGeometry() {
  return useMemo(() => {
    const w = DOOR.x1 - DOOR.x0;
    const l = DOOR.z1 - DOOR.z0;
    const s: Seg[] = [
      [0, 0, 0, w, 0, 0],
      [0, 0, l, w, 0, l],
      [0, 0, 0, 0, 0, l],
      [w, 0, 0, w, 0, l],
    ];
    for (const x of range(0, w, STEP).slice(1, -1)) s.push([x, 0, 0, x, 0, l]);
    // Gancho/puxador em "U" na ponta.
    s.push([w / 2 - 0.02, 0, l, w / 2 - 0.02, 0.025, l + 0.01], [w / 2 + 0.02, 0, l, w / 2 + 0.02, 0.025, l + 0.01]);
    s.push([w / 2 - 0.02, 0.025, l + 0.01, w / 2 + 0.02, 0.025, l + 0.01]);
    return bars(s);
  }, []);
}

/**
 * Gaiolinha da calopsita no estilo da real: arame branco, chapa branca cobrindo a parte de baixo
 * da frente, bandeja com pezinhos, portinha do teto aberta, poleiro e brinquedinho.
 * Origem = chão, centro; frente em +z.
 */
export function BirdCage() {
  const cage = useCageGeometry();
  const door = useDoorGeometry();
  useEffect(
    () => () => {
      cage.dispose();
      door.dispose();
    },
    [cage, door],
  );

  return (
    <group>
      {/* Bandeja */}
      <RoundedBox args={[W + 0.03, TRAY_H, D + 0.03]} radius={0.006} smoothness={2} position={[0, FEET + TRAY_H / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={WHITE} roughness={0.6} />
      </RoundedBox>
      {/* Argolinha da bandeja */}
      <mesh position={[0, FEET + TRAY_H / 2 - 0.004, D / 2 + 0.022]}>
        <torusGeometry args={[0.008, 0.0018, 6, 16]} />
        <meshStandardMaterial {...wire} />
      </mesh>

      {/* Grade */}
      <mesh geometry={cage} castShadow>
        <meshStandardMaterial {...wire} />
      </mesh>

      {/* Portinha do teto aberta, tombada pra trás */}
      <group position={[DOOR.x0, TOP, DOOR.z0]} rotation={[-1.9, 0, 0]}>
        <mesh geometry={door} castShadow>
          <meshStandardMaterial {...wire} />
        </mesh>
      </group>

      {/* Chapa branca cobrindo a parte de baixo da frente, com puxador */}
      <RoundedBox args={[W - 0.02, H * 0.6, 0.006]} radius={0.003} smoothness={2} position={[0, Y0 + 0.01 + (H * 0.6) / 2, D / 2 + 0.006]} castShadow receiveShadow>
        <meshStandardMaterial color="#f2efe8" roughness={0.45} />
      </RoundedBox>
      <mesh position={[0, Y0 + 0.01 + H * 0.6 - 0.02, D / 2 + 0.012]}>
        <torusGeometry args={[0.009, 0.002, 6, 16]} />
        <meshStandardMaterial {...wire} />
      </mesh>

      {/* Poleiro de madeira atravessando */}
      <mesh position={[0, Y0 + H * 0.62, -0.03]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, W - 0.01, 10]} />
        <meshStandardMaterial color={C.wood} roughness={0.8} />
      </mesh>

      {/* Potinho de comida */}
      <mesh position={[-0.13, Y0 + 0.018, -0.09]}>
        <cylinderGeometry args={[0.035, 0.03, 0.036, 20]} />
        <meshStandardMaterial color="#d9cfa4" roughness={0.7} />
      </mesh>

      {/* Brinquedinho pendurado: cordinha e contas coloridas */}
      <group position={[-0.15, TOP, 0.06]}>
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.0012, 0.0012, 0.08, 4]} />
          <meshStandardMaterial color="#c8b48a" roughness={1} />
        </mesh>
        {[
          ["#3f6fb0", 0.085],
          ["#d96b8a", 0.11],
          ["#e8c84a", 0.135],
        ].map(([color, y]) => (
          <mesh key={color} position={[0, -Number(y), 0]}>
            <sphereGeometry args={[0.012, 14, 10]} />
            <meshStandardMaterial color={String(color)} roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
