import { CatmullRomCurve3, Color, Float32BufferAttribute, TubeGeometry, Vector3, type Texture } from "three";

/** smoothstep: 0 antes de a, 1 depois de b, curva suave no meio. */
export const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Tubo que afina até a ponta, com cor por vértice indo de `base` a `tip`.
 * `taper` = quanto do raio some no fim (0.85 → a ponta fica com 15% do raio).
 */
export function taperedTube(
  curve: CatmullRomCurve3,
  radius: number,
  base: Color,
  tip: Color,
  { taper = 0.85, tubular = 32, radial = 8 }: { taper?: number; tubular?: number; radial?: number } = {},
) {
  const geo = new TubeGeometry(curve, tubular, radius, radial, false);
  const pos = geo.attributes.position;
  const colors: number[] = [];
  const center = new Vector3();
  const v = new Vector3();
  const c = new Color();
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    curve.getPointAt(t, center);
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      v.fromBufferAttribute(pos, k).sub(center).multiplyScalar(1 - taper * t).add(center);
      pos.setXYZ(k, v.x, v.y, v.z);
      c.copy(base).lerp(tip, smooth(0.5, 1, t));
      colors.push(c.r, c.g, c.b);
    }
  }
  geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Material macio (pena / pelo): sem brilho especular, com um leve `sheen`. */
export function SoftMaterial({
  color = "#ffffff",
  map,
  vertexColors = false,
}: {
  color?: string;
  map?: Texture;
  vertexColors?: boolean;
}) {
  return (
    <meshPhysicalMaterial
      color={color}
      map={map ?? null}
      vertexColors={vertexColors}
      roughness={1}
      sheen={0.35}
      sheenRoughness={0.8}
      sheenColor="#d8d8d8"
    />
  );
}
