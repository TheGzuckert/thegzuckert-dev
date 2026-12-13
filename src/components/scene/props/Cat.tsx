import { useMemo, useRef, type RefObject } from "react";
import { CatmullRomCurve3, Color, Matrix4, Quaternion, Vector3, type Group } from "three";
import { useFrame } from "@react-three/fiber";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SoftMaterial, taperedTube } from "@/components/scene/props/sculpt";

// Paleta: dourado-caramelo com listras marrons, creme no babador/focinho/patas.
const GOLD = "#c8964f";
const STRIPE = "#5a3d22";
const CREAM = "#f3e6cf";
const EAR_INNER = "#e8a9a0";
const NOSE = "#d98c80";
const BLUSH = "#e8968f";
const COLLAR = "#9fb3a0";
const COLLAR_BLUE = "#a9c8dd";
const COLLAR_PINK = "#e3bcc8";

// Corpo: "ovo" deitado. Tudo em metros; frente em +x, lado em z.
const BODY_POS = [-0.05, 0.078, 0] as const;
const BODY_SCALE = [0.14, 0.085, 0.11] as const;

// Cabeça grande (chibi), com o queixo nas patinhas.
const HEAD_POS = [0.085, 0.085, 0] as const;
const HEAD_R = 0.075;
const HEAD_S = [1, 0.92, 1.04] as const;

/** Ponto na pele da cabeça (elevação e, azimute a de +x para +z) e a normal ali. */
function onHead(e: number, a: number, lift = 0) {
  const n = new Vector3(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a));
  const p = new Vector3(n.x * HEAD_S[0], n.y * HEAD_S[1], n.z * HEAD_S[2]).multiplyScalar(HEAD_R + lift);
  return { p, n };
}

/** Rotação que deixa o +z local apontando para fora da pele, com o +y local "para cima". */
function facing(n: Vector3) {
  return new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(n, new Vector3(), new Vector3(0, 1, 0)));
}

const Y = new Vector3(0, 1, 0);

// Rabo: sai do quadril e contorna a frente do corpo até as patinhas.
const TAIL = [
  [-0.185, 0.035, 0.02],
  [-0.19, 0.025, 0.09],
  [-0.12, 0.02, 0.135],
  [-0.02, 0.018, 0.13],
  [0.07, 0.018, 0.1],
  [0.12, 0.02, 0.075],
] as const;

// Rabo em pé (quando ela anda): sai do quadril e sobe em gancho atrás do corpo.
const TAIL_UP = [
  [-0.17, 0.08, 0],
  [-0.22, 0.11, 0],
  [-0.245, 0.17, 0.01],
  [-0.235, 0.23, 0.02],
  [-0.205, 0.255, 0.025],
] as const;

/** Rabo afinando, com anéis alternando dourado e marrom (cor por vértice). */
function useTail(points: typeof TAIL | typeof TAIL_UP) {
  return useMemo(() => {
    const tubular = 72;
    const radial = 16;
    const gold = new Color(GOLD);
    const stripe = new Color(STRIPE);
    const geo = taperedTube(new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))), 0.02, gold, gold, {
      taper: 0.45,
      tubular,
      radial,
    });
    const col = geo.attributes.color;
    for (let i = 0; i <= tubular; i++) {
      const t = i / tubular;
      const c = t > 0.2 && (t * 7) % 1 < 0.38 ? stripe : gold;
      for (let j = 0; j <= radial; j++) col.setXYZ(i * (radial + 1) + j, c.r, c.g, c.b);
    }
    return geo;
  }, [points]);
}

/** Detalhes do rosto calculados uma vez: olhos, bochechas, listras da testa, orelhas e bigodes. */
function useFace() {
  return useMemo(() => {
    const eyes = [-1, 1].map((s) => {
      const { p, n } = onHead(0.1, s * 0.42, 0.0005);
      return { p, q: facing(n) };
    });
    const blush = [-1, 1].map((s) => {
      const { p, n } = onHead(-0.14, s * 0.66, 0.0008);
      return { p, q: facing(n) };
    });
    const stripes = [-0.24, 0, 0.24].map((a) => {
      const { p, n } = onHead(0.66, a, -0.0012);
      return { p, q: facing(n), long: a === 0 };
    });
    const ears = [-1, 1].map((s) => {
      const { p, n } = onHead(1.05, s * 0.75, -0.008);
      const dir = n.clone().add(new Vector3(-0.25, 1.1, 0)).normalize(); // em pé, levemente para trás
      return { p, q: new Quaternion().setFromUnitVectors(Y, dir) };
    });
    const whiskers = [-1, 1].flatMap((s) =>
      [-0.12, 0.05].map((dy) => {
        const base = new Vector3(0.07, -0.022, s * 0.022);
        const dir = new Vector3(0.3, dy, s).normalize();
        const white = new Color("#ffffff");
        return taperedTube(
          new CatmullRomCurve3([base, base.clone().addScaledVector(dir, 0.026), base.clone().addScaledVector(dir, 0.05).add(new Vector3(0, -0.004, 0))]),
          0.0005,
          white,
          white,
          { taper: 0.5, tubular: 12, radial: 4 },
        );
      }),
    );
    return { eyes, blush, stripes, ears, whiskers };
  }, []);
}

/** Quanto o corpo sobe quando ela fica em pé. */
const LEG_H = 0.05;
/**
 * Altura do "quadril/ombro" de onde as perninhas saem, no referencial do corpo (antes de subir).
 * Fica ~2,5 cm DENTRO do tronco: a perna nasce de dentro do corpo e vai até o chão, sem vão.
 */
const HIP_Y = 0.055;
// Perninhas: [x, z, fase da passada] — sob a parte mais funda do tronco; pares diagonais andam juntos.
const LEGS = [
  [0.05, 0.042, 0],
  [0.05, -0.042, Math.PI],
  [-0.11, 0.048, Math.PI],
  [-0.11, -0.048, 0],
] as const;

/**
 * Pose controlada de fora (CatLife): `awake` 0 = deitada dormindo, 1 = em pé de olhos abertos;
 * `walk` 0..1 = intensidade da passada; `phase` = fase da passada em radianos.
 */
export type CatMotion = { awake: number; walk: number; phase: number };

/** Gatinha chibi dourada rajada dormindo em "pãozinho", de coleira pastel. Origem = superfície onde deita; rosto em +x. */
export function Cat({ motion }: { motion?: RefObject<CatMotion> }) {
  const reduced = useReducedMotion();
  const body = useRef<Group>(null);
  const lift = useRef<Group>(null);
  const head = useRef<Group>(null);
  const legs = useRef<(Group | null)[]>([]);
  const shins = useRef<(Group | null)[]>([]);
  const paws = useRef<(Group | null)[]>([]);
  const lying = useRef<Group>(null); // patinhas dobradas + rabo enrolado
  const standing = useRef<Group>(null); // rabo em pé
  const eyesClosed = useRef<Group>(null);
  const eyesOpen = useRef<Group>(null);
  const tail = useTail(TAIL);
  const tailUp = useTail(TAIL_UP);
  const face = useFace();

  useFrame(({ clock }) => {
    const m = motion?.current;
    const awake = m?.awake ?? 0;
    const walk = m?.walk ?? 0;
    const phase = m?.phase ?? 0;
    const t = clock.elapsedTime;

    if (body.current) {
      const k = reduced ? 1 : 1 + 0.02 * Math.sin(t * 1.7) * (1 - awake);
      body.current.scale.set(BODY_SCALE[0], BODY_SCALE[1] * k, BODY_SCALE[2] * k);
    }
    const liftY = awake * LEG_H + walk * 0.006 * Math.abs(Math.sin(phase));
    if (lift.current) lift.current.position.y = liftY;
    if (head.current) {
      // Dormindo: cabeça caída de sono. Acordada: erguida, balançando de leve com o passo.
      head.current.rotation.set(0.12 * (1 - awake), 0, -0.06 * (1 - awake) + 0.05 * awake + walk * 0.04 * Math.sin(phase));
      head.current.position.y = HEAD_POS[1] + awake * 0.02;
    }
    // Cada perna vai do quadril (dentro do tronco) até o chão: o comprimento acompanha o quanto o corpo subiu.
    const swingMax = 0.4;
    legs.current.forEach((g, i) => {
      if (!g) return;
      const swing = walk * swingMax * Math.sin(phase + LEGS[i][2]);
      const len = (HIP_Y + liftY) / Math.cos(swing);
      g.visible = awake > 0.05;
      g.rotation.z = swing;
      const shin = shins.current[i];
      if (shin) {
        shin.scale.y = len;
        shin.position.y = -len / 2;
      }
      const paw = paws.current[i];
      if (paw) {
        paw.position.y = -len + 0.008;
        paw.rotation.z = -swing; // patinha fica rente ao chão
      }
    });
    const up = awake > 0.5;
    if (lying.current) lying.current.visible = !up;
    if (standing.current) standing.current.visible = up;
    if (eyesClosed.current) eyesClosed.current.visible = awake < 0.3;
    if (eyesOpen.current) eyesOpen.current.visible = awake >= 0.3;
  });

  return (
    <group>
      <group ref={lift}>
      {/* Perninhas (só em pé): nascem dentro do tronco e descem até o chão; balançam no eixo z */}
      {LEGS.map(([x, z], i) => (
        <group
          key={i}
          ref={(g) => {
            legs.current[i] = g;
          }}
          position={[x, HIP_Y, z]}
          visible={false}
        >
          <group
            ref={(g) => {
              shins.current[i] = g;
            }}
          >
            <mesh castShadow>
              <cylinderGeometry args={[0.02, 0.016, 1, 20]} />
              <SoftMaterial color={GOLD} />
            </mesh>
          </group>
          <group
            ref={(g) => {
              paws.current[i] = g;
            }}
          >
            <mesh position={[0.005, 0, 0]} scale={[1.3, 0.6, 1.05]} castShadow>
              <sphereGeometry args={[0.018, 24, 16]} />
              <SoftMaterial color={CREAM} />
            </mesh>
          </group>
        </group>
      ))}
      {/* Corpo-ovo com babador e listras no dorso (respira devagar) */}
      <group ref={body} position={[...BODY_POS]} scale={[...BODY_SCALE]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[1, 64, 48]} />
          <SoftMaterial color={GOLD} />
        </mesh>
        <mesh position={[0.62, -0.22, 0]}>
          <sphereGeometry args={[0.55, 48, 32]} />
          <SoftMaterial color={CREAM} />
        </mesh>
        {/* Listras: arcos colados na pele, atravessando o dorso */}
        {[-0.6, -0.3, 0.0, 0.28].map((sx) => (
          <group key={sx} position={[sx, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <mesh rotation={[0, 0, 0.17 * Math.PI]}>
              <torusGeometry args={[Math.sqrt(1 - sx * sx) + 0.004, 0.075, 12, 64, 0.66 * Math.PI]} />
              <SoftMaterial color={STRIPE} />
            </mesh>
          </group>
        ))}
      </group>

      <group ref={lying}>
      {/* Quadril e patinha traseira */}
      <mesh position={[-0.1, 0.062, 0.07]} scale={[1, 0.9, 0.8]} castShadow>
        <sphereGeometry args={[0.055, 48, 32]} />
        <SoftMaterial color={GOLD} />
      </mesh>
      <mesh position={[-0.05, 0.013, 0.108]} scale={[1.5, 0.65, 1]} castShadow>
        <sphereGeometry args={[0.022, 32, 20]} />
        <SoftMaterial color={CREAM} />
      </mesh>

      {/* Rabo anelado */}
      <mesh geometry={tail} castShadow receiveShadow>
        <SoftMaterial vertexColors />
      </mesh>

      {/* Patinhas da frente sob o queixo */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.132, 0.016, s * 0.036]} scale={[1.5, 0.62, 0.95]} castShadow>
          <sphereGeometry args={[0.026, 32, 20]} />
          <SoftMaterial color={CREAM} />
        </mesh>
      ))}
      </group>

      {/* Rabo em pé, quando anda */}
      <group ref={standing} visible={false}>
        <mesh position={[-0.1, 0.062, 0]} scale={[1, 0.9, 0.9]} castShadow>
          <sphereGeometry args={[0.055, 48, 32]} />
          <SoftMaterial color={GOLD} />
        </mesh>
        <mesh geometry={tailUp} castShadow receiveShadow>
          <SoftMaterial vertexColors />
        </mesh>
      </group>

      {/* Coleira pastel com plaquinha */}
      <group position={[0.03, 0.084, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh scale={[1.12, 1, 1]}>
          <torusGeometry args={[0.062, 0.0065, 16, 64]} />
          <meshStandardMaterial color={COLLAR} roughness={0.85} />
        </mesh>
        <group position={[-0.058, 0.04, 0.004]} rotation={[0, 0, 0.94]}>
          <mesh>
            <boxGeometry args={[0.024, 0.006, 0.022]} />
            <meshStandardMaterial color={COLLAR_PINK} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.0015, 0]}>
            <boxGeometry args={[0.016, 0.006, 0.015]} />
            <meshStandardMaterial color={COLLAR_BLUE} roughness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Cabeça grande, levemente inclinada de sono */}
      <group ref={head} position={[...HEAD_POS]} rotation={[0.12, 0, -0.06]}>
        <mesh scale={[...HEAD_S]} castShadow receiveShadow>
          <sphereGeometry args={[HEAD_R, 64, 48]} />
          <SoftMaterial color={GOLD} />
        </mesh>

        {/* Focinho creme, nariz rosa e boquinha em "w" */}
        <mesh position={[0.055, -0.024, 0]} scale={[0.75, 0.7, 1.2]}>
          <sphereGeometry args={[0.034, 40, 28]} />
          <SoftMaterial color={CREAM} />
        </mesh>
        <mesh position={[0.08, -0.012, 0]} scale={[0.7, 0.6, 1.1]}>
          <sphereGeometry args={[0.009, 24, 16]} />
          <meshStandardMaterial color={NOSE} roughness={0.6} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.081, -0.023, s * 0.0058]} rotation={[0, Math.PI / 2, Math.PI]}>
            <torusGeometry args={[0.0058, 0.0011, 8, 24, Math.PI]} />
            <meshStandardMaterial color={STRIPE} roughness={0.8} />
          </mesh>
        ))}

        {/* Olhinhos fechados em "∪" */}
        <group ref={eyesClosed}>
          {face.eyes.map(({ p, q }, i) => (
            <group key={i} position={p} quaternion={q}>
              <mesh rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.011, 0.0021, 10, 32, Math.PI]} />
                <meshStandardMaterial color="#2a1c12" roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>
        {/* Olhos abertos: bolinhas escuras com brilho */}
        <group ref={eyesOpen} visible={false}>
          {face.eyes.map(({ p, q }, i) => (
            <group key={i} position={p} quaternion={q}>
              <mesh scale={[1, 1.15, 0.45]}>
                <sphereGeometry args={[0.011, 24, 16]} />
                <meshStandardMaterial color="#1e140c" roughness={0.3} />
              </mesh>
              <mesh position={[0.003, 0.004, 0.005]}>
                <sphereGeometry args={[0.0028, 12, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>

        {/* Bochechas rosadas */}
        {face.blush.map(({ p, q }, i) => (
          <mesh key={i} position={p} quaternion={q}>
            <circleGeometry args={[0.012, 32]} />
            <meshStandardMaterial color={BLUSH} transparent opacity={0.5} roughness={1} />
          </mesh>
        ))}

        {/* Listrinhas da testa */}
        {face.stripes.map(({ p, q, long }, i) => (
          <group key={i} position={p} quaternion={q}>
            <mesh scale={[1, 1, 0.5]}>
              <capsuleGeometry args={[0.0042, long ? 0.022 : 0.015, 6, 16]} />
              <SoftMaterial color={STRIPE} />
            </mesh>
          </group>
        ))}

        {/* Orelhas: cone dourado, dentro rosa, pontinha escura */}
        {face.ears.map(({ p, q }, i) => (
          <group key={i} position={p} quaternion={q}>
            <mesh position={[0, 0.032, 0]} scale={[0.6, 1, 1]} castShadow>
              <coneGeometry args={[0.031, 0.064, 32]} />
              <SoftMaterial color={GOLD} />
            </mesh>
            <mesh position={[0.0095, 0.026, 0]} scale={[0.35, 1, 1]}>
              <coneGeometry args={[0.021, 0.047, 32]} />
              <SoftMaterial color={EAR_INNER} />
            </mesh>
            <mesh position={[0, 0.0565, 0]} scale={[0.62, 1, 1]}>
              <coneGeometry args={[0.009, 0.016, 24]} />
              <SoftMaterial color={STRIPE} />
            </mesh>
          </group>
        ))}

        {/* Bigodes */}
        {face.whiskers.map((geo, i) => (
          <mesh key={i} geometry={geo}>
            <meshStandardMaterial color="#ffffff" transparent opacity={0.55} roughness={0.5} />
          </mesh>
        ))}
      </group>
      </group>
    </group>
  );
}
