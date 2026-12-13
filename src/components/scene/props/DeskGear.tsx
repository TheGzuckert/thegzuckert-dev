import { DoubleSide } from "three";
import { RoundedBox } from "@react-three/drei";
import { C } from "@/components/scene/constants";
import { useTopoTexture } from "@/components/scene/textures";

/** Desk mat topográfico. Origem = centro, lado longo em x. */
export function DeskMat() {
  const topo = useTopoTexture();
  return (
    <RoundedBox args={[0.9, 0.003, 0.4]} radius={0.0015} smoothness={2} position={[0, 0.0015, 0]} receiveShadow>
      <meshStandardMaterial map={topo} roughness={0.95} />
    </RoundedBox>
  );
}

const KEY = 0.0175;
const ROWS: { count: number; mods: number[] }[] = [
  { count: 15, mods: [0, 13, 14] },
  { count: 15, mods: [0, 14] },
  { count: 14, mods: [0, 12, 13] },
  { count: 13, mods: [0, 11, 12] },
  { count: 10, mods: [0, 1, 2, 7, 8, 9] },
];

/** Teclado mecânico 75% cinza/branco. Origem = centro da base; usuário fica em +z. */
export function Keyboard() {
  const width = 0.32;
  return (
    <group>
      <RoundedBox args={[width, 0.022, 0.125]} radius={0.006} smoothness={3} position={[0, 0.011, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#d9d6cf" roughness={0.6} />
      </RoundedBox>
      {ROWS.map((row, r) => {
        const step = (width - 0.02) / row.count;
        return Array.from({ length: row.count }, (_, k) => {
          const isMod = row.mods.includes(k);
          // barra de espaço na última fileira
          const isSpace = r === ROWS.length - 1 && k === 4;
          const w = isSpace ? step * 3 - 0.003 : step - 0.003;
          const x = -width / 2 + 0.01 + step * k + step / 2 + (isSpace ? step : 0);
          if (r === ROWS.length - 1 && (k === 5 || k === 6)) return null;
          return (
            <mesh key={`${r}-${k}`} position={[x, 0.029, -0.045 + r * (KEY + 0.004)]}>
              <boxGeometry args={[w, 0.012, KEY]} />
              <meshStandardMaterial color={r === 0 && k === 0 ? "#c2553a" : isMod ? "#8a8781" : "#eeebe4"} roughness={0.7} />
            </mesh>
          );
        });
      })}
    </group>
  );
}

/** Mouse preto. Origem = centro no tampo. */
export function Mouse() {
  return (
    <group>
      <mesh position={[0, 0.002, 0]} scale={[0.032, 0.02, 0.062]} castShadow>
        <sphereGeometry args={[1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#121214" roughness={0.4} />
      </mesh>
      {/* Divisão dos botões */}
      <mesh position={[0, 0.0205, -0.03]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.0015, 0.001, 0.03]} />
        <meshStandardMaterial color="#2c2c30" />
      </mesh>
    </group>
  );
}

/** Caneca de cerâmica com alça. Origem = base no tampo. */
export function Mug({ color = "#d8d2c4" }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 0.045, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.036, 0.09, 32, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.35} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 0.002, 0]}>
        <cylinderGeometry args={[0.036, 0.036, 0.004, 32]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      {/* Café */}
      <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.038, 32]} />
        <meshStandardMaterial color="#3b2416" roughness={0.2} />
      </mesh>
      <mesh position={[0.045, 0.047, 0]} castShadow>
        <torusGeometry args={[0.022, 0.006, 10, 24]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
    </group>
  );
}

/** Fone de ouvido over-ear pendurado num suporte. Origem = base no tampo; conchas nos lados (x). */
export function HeadphoneStand() {
  const ARC_Y = 0.2; // centro do arco da tiara
  const ARC_R = 0.075;
  return (
    <group>
      <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.055, 0.06, 0.012, 32]} />
        <meshStandardMaterial color={C.metal} metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Haste até encostar por dentro do topo da tiara */}
      <mesh position={[0, 0.137, 0]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.25, 12]} />
        <meshStandardMaterial color={C.metal} metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Tiara em pé (arco de cima) + almofada */}
      <mesh position={[0, ARC_Y, 0]} castShadow>
        <torusGeometry args={[ARC_R, 0.008, 12, 48, Math.PI]} />
        <meshStandardMaterial color="#2a2a2e" roughness={0.5} />
      </mesh>
      <mesh position={[0, ARC_Y, 0]} rotation={[0, 0, Math.PI * 0.25]}>
        <torusGeometry args={[ARC_R - 0.004, 0.009, 12, 32, Math.PI * 0.5]} />
        <meshStandardMaterial color="#3a3a40" roughness={0.9} />
      </mesh>
      {/* Conchas penduradas nas pontas, almofadas viradas para dentro */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (ARC_R + 0.004), ARC_Y - 0.035, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.008, 0.04, 0.012]} />
            <meshStandardMaterial color="#2a2a2e" roughness={0.5} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.028, 32]} />
            <meshStandardMaterial color="#2a2a2e" roughness={0.6} />
          </mesh>
          <mesh position={[-s * 0.018, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.03, 0.01, 12, 32]} />
            <meshStandardMaterial color="#3a3a40" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
