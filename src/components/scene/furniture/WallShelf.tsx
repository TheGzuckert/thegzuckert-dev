import { RoundedBox } from "@react-three/drei";
import { C } from "@/components/scene/constants";

const LEN = 0.9;
const DEPTH = 0.2;
const T = 0.025;

// Livros: [largura, altura, cor, inclinação]
const BOOKS = [
  [0.03, 0.2, "#7a3b3b", 0],
  [0.025, 0.18, "#2f4a6b", 0],
  [0.035, 0.22, "#c9a24a", 0],
  [0.028, 0.17, "#3e5e4a", 0],
  [0.03, 0.2, "#5b4a6b", 0],
  [0.022, 0.16, "#d8d2c4", 0.22],
] as const;

/** Livros enfileirados da esquerda para a direita; o último fica inclinado. */
const BOOK_LAYOUT = BOOKS.map(([w, h, color, tilt], i) => {
  const x = -LEN / 2 + 0.06 + BOOKS.slice(0, i).reduce((sum, b) => sum + b[0] + 0.004, 0);
  const pos: [number, number, number] = [x + w / 2 + (tilt ? 0.05 : 0), T / 2 + h / 2 - (tilt ? 0.012 : 0), DEPTH / 2 - 0.02];
  return { w, h, color, tilt, pos };
});

/** Prateleira de parede: livros, plantinha pendente e uma figurinha. Origem = centro da tábua, encostada na parede; frente em +z. */
export function WallShelf() {
  return (
    <group>
      <RoundedBox args={[LEN, T, DEPTH]} radius={0.006} smoothness={2} position={[0, 0, DEPTH / 2]} castShadow receiveShadow>
        <meshStandardMaterial color={C.wood} roughness={0.6} />
      </RoundedBox>
      {/* Mãos-francesas */}
      {[-LEN / 2 + 0.08, LEN / 2 - 0.08].map((bx) => (
        <mesh key={bx} position={[bx, -0.06, 0.04]} castShadow>
          <boxGeometry args={[0.015, 0.1, 0.08]} />
          <meshStandardMaterial color={C.metal} metalness={0.5} roughness={0.5} />
        </mesh>
      ))}

      {/* Livros */}
      {BOOK_LAYOUT.map(({ w, h, color, tilt, pos }, i) => (
        <mesh key={i} position={pos} rotation={[0, 0, -tilt]} castShadow>
          <boxGeometry args={[w, h, 0.14]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      ))}

      {/* Plantinha pendente */}
      <group position={[0.22, T / 2, DEPTH / 2]}>
        <mesh position={[0, 0.045, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.09, 24]} />
          <meshStandardMaterial color="#e9e4d8" roughness={0.4} />
        </mesh>
        {[
          [-0.04, 0.05, 0.16, 0.5],
          [0.0, 0.06, 0.22, -0.2],
          [0.04, 0.05, 0.13, -0.6],
          [0.02, 0.07, 0.18, 0.9],
        ].map(([dx, dz, len, ry], i) => (
          <group key={i} position={[dx, 0.08, dz]} rotation={[0.25, ry, 0]}>
            {Array.from({ length: Math.round(len / 0.03) }, (_, k) => (
              <mesh key={k} position={[0, -k * 0.03, k * 0.004]} rotation={[0.5, 0, k % 2 ? 0.6 : -0.6]} scale={[1, 0.4, 1]}>
                <sphereGeometry args={[0.016, 10, 8]} />
                <meshStandardMaterial color={k % 2 ? "#4f7d40" : "#5f9150"} roughness={0.6} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Figurinha: robozinho */}
      <group position={[0.38, T / 2, DEPTH / 2]}>
        <RoundedBox args={[0.05, 0.06, 0.04]} radius={0.01} smoothness={3} position={[0, 0.03, 0]} castShadow>
          <meshStandardMaterial color="#d9d4c7" roughness={0.5} />
        </RoundedBox>
        <RoundedBox args={[0.06, 0.045, 0.045]} radius={0.012} smoothness={3} position={[0, 0.085, 0]} castShadow>
          <meshStandardMaterial color="#d9d4c7" roughness={0.5} />
        </RoundedBox>
        {[-0.012, 0.012].map((ex) => (
          <mesh key={ex} position={[ex, 0.088, 0.023]}>
            <sphereGeometry args={[0.006, 12, 8]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.5} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
