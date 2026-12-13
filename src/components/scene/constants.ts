/** Paleta escura/minimalista (grafite tipo janela dark do macOS). 1 unidade = 1 metro. */
export const C = {
  wall: "#2a2a2c",
  baseboard: "#1f1f21",
  floor: "#0e0e10",
  tileA: "#1c1c1f",
  tileB: "#232326",
  desk: "#1c1c1e",
  metal: "#141416",
  spaceBlack: "#2f3033",
  rug: "#141418",
  wood: "#a0623a",
  shade: "#cdb08a",
  led: "#ffb35c",
  mesh: "#1d1d1f",
  fabric: "#2c2c2f",
  sheet: "#3b3b3f",
  duvet: "#36363c",
  pillow: "#9d9a94",
  headboard: "#1b1b1d",
  nightstand: "#1e1e20",
} as const;

/** Altura do tampo da mesa. */
export const DESK_H = 0.75;

/** Dimensões do quarto: paredes no fundo (z = -HALF) e à esquerda (x = -HALF). */
export const ROOM_SIZE = 4;
export const ROOM_H = 2.6;
export const HALF = ROOM_SIZE / 2;
export const QUARTER = Math.PI / 2;

/** Porta na parede esquerda: centro do vão em z, largura e altura. */
export const DOOR = { z: 0.95, w: 0.85, h: 2.05 } as const;
