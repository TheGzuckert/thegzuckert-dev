import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  LatheGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Group,
} from "three";
import { SoftMaterial, smooth, taperedTube } from "@/components/scene/props/sculpt";

const GREY = new Color("#8f9194");
const BELLY = new Color("#a6a8aa");
const CHEST = new Color("#c9c48a"); // amarelo que desbota no cinza do peito
const YELLOW = new Color("#e2d67a");
const FACE = new Color("#efe7a0");
const CREST_TIP = new Color("#b9b386");
const WING = "#4a4c50";
const WING_WHITE = "#ece9e2";
const CHEEK = "#e0743c";
const BEAK = "#b3b0b3";
const FEET = "#d8a7a2";
const EYE = "#2b2b2b";

/** Altura do centro da cabeça. */
const HEAD_Y = 0.128;
const HEAD_R = 0.034;

// Silhueta (raio, altura) do corpo + cabeça numa peça só: barriga fofada, pescoço, cabeça.
const PROFILE = [
  [0, 0.012],
  [0.026, 0.016],
  [0.043, 0.03],
  [0.051, 0.05],
  [0.051, 0.066],
  [0.046, 0.083],
  [0.037, 0.098],
  [0.031, 0.109],
  [0.032, 0.118],
  [0.034, 0.13],
  [0.032, 0.144],
  [0.024, 0.157],
  [0.012, 0.165],
  [0, 0.168],
] as const;

// Penas do topete: [deslocamento em x, escala]
const CREST = [
  [-0.006, 0.8],
  [-0.003, 0.95],
  [0, 1.05],
  [0.003, 0.95],
  [0.006, 0.8],
] as const;

/** Corpo liso com degradê de cor por vértice: cinza → peito amarelado → rosto amarelo. */
function useBodyGeometry() {
  return useMemo(() => {
    const spline = new CatmullRomCurve3(PROFILE.map(([r, y]) => new Vector3(r, y, 0)));
    const pts = spline.getPoints(80).map((p) => new Vector2(Math.max(0, p.x), p.y));
    const geo = new LatheGeometry(pts, 72);
    const pos = geo.attributes.position;
    const colors: number[] = [];
    const c = new Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const front = z / (Math.hypot(x, z) || 1); // 1 = frente, -1 = costas
      c.copy(GREY);
      if (front > 0) c.lerp(BELLY, 0.55 * front * (1 - smooth(0.07, 0.09, y)));
      c.lerp(CHEST, 0.85 * Math.max(0, front) * smooth(0.068, 0.096, y));
      const head = smooth(0.098, 0.116, y + 0.01 * front);
      c.lerp(YELLOW, head);
      if (front > 0.3) c.lerp(FACE, head * (front - 0.3) * 0.9);
      if (front < 0) c.lerp(GREY, head * 0.4 * -front); // nuca acinzentada
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
    return geo;
  }, []);
}

function useCrestGeometries() {
  return useMemo<BufferGeometry[]>(
    () =>
      CREST.map(([x, s]) =>
        taperedTube(
          new CatmullRomCurve3([
            new Vector3(x, HEAD_Y + 0.024, 0.02),
            new Vector3(x * 1.3, HEAD_Y + 0.05 * s, 0.018),
            new Vector3(x * 1.6, HEAD_Y + 0.075 * s, 0.002),
            new Vector3(x * 1.8, HEAD_Y + 0.088 * s, -0.02 * s),
          ]),
          0.0036,
          YELLOW,
          CREST_TIP,
        ),
      ),
    [],
  );
}

/** Olhinho fechado: arquinho fino. */
function useEyeGeometry() {
  return useMemo(
    () =>
      new TubeGeometry(
        new CatmullRomCurve3([new Vector3(-0.006, 0.0015, 0), new Vector3(0, -0.0018, 0.0008), new Vector3(0.006, 0.0015, 0)]),
        16,
        0.0011,
        6,
        false,
      ),
    [],
  );
}

/**
 * Pose controlada de fora (BirdWander): `walking` 0..1 = pulinhos e olhos abertos;
 * `phase` = fase dos pulinhos; `peck` 0..1 = inclinação de bicadinha para a frente.
 */
export type BirdMotion = { walking: number; phase: number; peck: number };

/** Calopsita dormindo, toda fofada. Origem = onde os pés apoiam; frente em +z. */
export function Cockatiel({ motion }: { motion?: RefObject<BirdMotion> }) {
  const body = useBodyGeometry();
  const crest = useCrestGeometries();
  const eye = useEyeGeometry();
  const root = useRef<Group>(null);
  const feet = useRef<(Group | null)[]>([]);
  const eyesClosed = useRef<Group>(null);
  const eyesOpen = useRef<Group>(null);

  useFrame(() => {
    const m = motion?.current;
    const walking = m?.walking ?? 0;
    const phase = m?.phase ?? 0;
    const peck = m?.peck ?? 0;
    if (root.current) {
      root.current.position.y = walking * 0.014 * Math.abs(Math.sin(phase));
      // Gira em volta dos pés: inclina pra frente na bicada, gingando de lado ao andar.
      root.current.rotation.set(peck * 0.55 + walking * 0.08, 0, walking * 0.12 * Math.sin(phase));
    }
    feet.current.forEach((f, i) => {
      if (f) f.position.y = walking * 0.004 * Math.max(0, Math.sin(phase + i * Math.PI));
    });
    const awake = walking > 0.3 || peck > 0.3;
    if (eyesClosed.current) eyesClosed.current.visible = !awake;
    if (eyesOpen.current) eyesOpen.current.visible = awake;
  });

  return (
    <group ref={root}>
      {/* Pés rosados: dedinhos saindo por baixo da barriga */}
      {[-0.01, 0.01].map((x, i) => (
        <group
          key={x}
          ref={(g) => {
            feet.current[i] = g;
          }}
        >
          {/* Perninha: sobe do pé até dentro da barriga, sem vão entre o corpo e o chão */}
          <mesh position={[x, 0.016, 0.006]} castShadow>
            <cylinderGeometry args={[0.0042, 0.0035, 0.026, 10]} />
            <meshStandardMaterial color={FEET} roughness={0.8} />
          </mesh>
          {/* Dedinhos: dois pra frente, um pra trás */}
          {[-0.15, 0.15].map((ry) => (
            <mesh key={ry} position={[x, 0.004, 0.012]} rotation={[Math.PI / 2, 0, ry]} castShadow>
              <capsuleGeometry args={[0.004, 0.01, 6, 12]} />
              <meshStandardMaterial color={FEET} roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[x, 0.004, -0.002]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.0035, 0.006, 6, 10]} />
            <meshStandardMaterial color={FEET} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Corpo + cabeça */}
      <mesh geometry={body} castShadow receiveShadow>
        <SoftMaterial vertexColors />
      </mesh>

      {/* Cauda: penas longas em leque estreito */}
      <group position={[0, 0.04, -0.04]} rotation={[-0.22, 0, 0]}>
        {[-0.14, 0, 0.14].map((ry) => (
          <group key={ry} rotation={[0, ry, 0]}>
            <mesh position={[0, 0, -0.065]} scale={[0.011, 0.0035, 0.072]} castShadow>
              <sphereGeometry args={[1, 32, 16]} />
              <SoftMaterial color={WING} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Asas dobradas, rentes ao corpo, com a faixa branca do ombro */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.041, 0.072, -0.02]} rotation={[-0.45, side * 0.14, side * -0.06]}>
          <mesh scale={[0.013, 0.029, 0.064]} castShadow>
            <sphereGeometry args={[1, 48, 32]} />
            <SoftMaterial color={WING} />
          </mesh>
          <mesh position={[side * 0.006, 0.013, 0.014]} scale={[0.008, 0.009, 0.032]}>
            <sphereGeometry args={[1, 40, 24]} />
            <SoftMaterial color={WING_WHITE} />
          </mesh>
        </group>
      ))}

      {/* Topete curvado para trás */}
      {crest.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow>
          <SoftMaterial vertexColors />
        </mesh>
      ))}

      {/* Rosto: bochechas, olhinhos fechados e bico */}
      {[-1, 1].map((side) => (
        <group key={side} position={[0, HEAD_Y - 0.004, 0]} rotation={[0, side * 1.05, 0]}>
          <mesh position={[0, 0, HEAD_R - 0.002]} scale={[1, 1.1, 0.32]}>
            <sphereGeometry args={[0.0115, 32, 16]} />
            <meshStandardMaterial color={CHEEK} roughness={0.9} />
          </mesh>
        </group>
      ))}
      <group ref={eyesClosed}>
        {[-1, 1].map((side) => (
          <group key={side} position={[0, HEAD_Y + 0.008, 0]} rotation={[0, side * 0.72, 0]}>
            <mesh geometry={eye} position={[0, 0, HEAD_R - 0.0005]}>
              <meshStandardMaterial color={EYE} roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
      {/* Olhos abertos: bolinhas pretas com brilho */}
      <group ref={eyesOpen} visible={false}>
        {[-1, 1].map((side) => (
          <group key={side} position={[0, HEAD_Y + 0.008, 0]} rotation={[0, side * 0.72, 0]}>
            <mesh position={[0, 0, HEAD_R - 0.002]} scale={[1, 1, 0.5]}>
              <sphereGeometry args={[0.0055, 16, 12]} />
              <meshStandardMaterial color={EYE} roughness={0.3} />
            </mesh>
            <mesh position={[0.0015, 0.002, HEAD_R + 0.0008]}>
              <sphereGeometry args={[0.0015, 8, 6]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}
      </group>
      <group position={[0, HEAD_Y - 0.012, HEAD_R - 0.004]} rotation={[0.5, 0, 0]}>
        <mesh scale={[0.8, 1, 0.85]} castShadow>
          <sphereGeometry args={[0.011, 32, 20]} />
          <meshStandardMaterial color={BEAK} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.008, 0.004]} scale={[0.5, 0.8, 0.5]}>
          <sphereGeometry args={[0.008, 24, 16]} />
          <meshStandardMaterial color="#9c999c" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
