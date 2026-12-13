import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** PRNG determinístico: a cena fica igual em todo carregamento. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return [el, el.getContext("2d")!] as const;
}

function toTexture(el: HTMLCanvasElement) {
  const tex = new CanvasTexture(el);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Desk mat branco com curvas de nível (como o da foto). */
function makeTopo() {
  const [el, ctx] = canvas(1024, 460);
  const r = rng(42);
  ctx.fillStyle = "#f2f1ec";
  ctx.fillRect(0, 0, el.width, el.height);
  ctx.strokeStyle = "#8f8f8a";
  ctx.lineWidth = 1.6;
  for (let c = 0; c < 6; c++) {
    const cx = r() * el.width;
    const cy = r() * el.height;
    const p1 = r() * Math.PI * 2;
    const p2 = r() * Math.PI * 2;
    for (let k = 1; k <= 9; k++) {
      const r0 = k * 22;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.05) {
        const rad = r0 * (1 + 0.18 * Math.sin(3 * a + p1) + 0.09 * Math.sin(5 * a + p2));
        const x = cx + Math.cos(a) * rad * 1.4;
        const y = cy + Math.sin(a) * rad;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  return toTexture(el);
}

// ── Editor de código "ao vivo" (monitor e MacBook) ──
const CODE_W = 640;
const CODE_H = 400;
const SIDEBAR = 130;
const GUTTER = 36;
const CODE_X = SIDEBAR + GUTTER + 10;
const TOP = 34;
const LINE_H = 13;
const ROWS = Math.floor((CODE_H - TOP - 6) / LINE_H);
const TOKEN_COLORS = ["#c792ea", "#82aaff", "#c3e88d", "#f78c6c", "#89ddff", "#d0d3e2", "#d0d3e2"];

type CodeLine = { indent: number; tokens: { w: number; color: string }[]; len: number };

/** Gera um "arquivo" determinístico: linhas com indentação e tokens coloridos. */
function makeCodeFile(seed: number, count = 60): CodeLine[] {
  const r = rng(seed);
  let indent = 0;
  return Array.from({ length: count }, () => {
    if (r() < 0.12) return { indent: 0, tokens: [], len: 0 };
    indent = Math.max(0, Math.min(3, indent + (r() < 0.25 ? 1 : r() < 0.3 ? -1 : 0)));
    const tokens = Array.from({ length: 1 + Math.floor(r() * 5) }, () => ({
      w: 14 + r() * 56,
      color: TOKEN_COLORS[Math.floor(r() * TOKEN_COLORS.length)],
    }));
    const len = tokens.reduce((sum, t) => sum + t.w + 7, 0);
    return { indent, tokens, len };
  });
}

/**
 * Editor que "digita" sozinho: revela os tokens aos poucos, com cursor piscando,
 * rola quando chega ao pé da tela e recomeça ao fim do arquivo (loop).
 */
function createLiveCode(seed: number) {
  const [el, ctx] = canvas(CODE_W, CODE_H);
  const file = makeCodeFile(seed);
  const sidebar = rng(seed + 100);
  const sideRows = Array.from({ length: 26 }, () => ({ indent: sidebar() < 0.3 ? 12 : 0, w: 40 + sidebar() * 60 }));
  const speed = 260 + (seed % 7) * 18; // px de "texto" por segundo, varia por tela
  const texture = toTexture(el);
  let line = 0;
  let px = 0;
  let hold = 0;
  let clock = 0;
  let sinceDraw = 1;

  function draw(full = false) {
    ctx.fillStyle = "#1b1d27";
    ctx.fillRect(0, 0, CODE_W, CODE_H);
    // Sidebar com árvore de arquivos + barra de abas
    ctx.fillStyle = "#14151d";
    ctx.fillRect(0, 0, SIDEBAR, CODE_H);
    ctx.fillStyle = "#3b3f5c";
    sideRows.forEach((row, i) => ctx.fillRect(14 + row.indent, 34 + i * 14, row.w, 6));
    ctx.fillStyle = "#23263a";
    ctx.fillRect(SIDEBAR, 0, CODE_W - SIDEBAR, 22);
    ctx.fillStyle = "#1b1d27";
    ctx.fillRect(SIDEBAR + 4, 4, 110, 18);
    ctx.fillStyle = "#82aaff";
    ctx.fillRect(SIDEBAR + 14, 11, 70, 5);

    const current = full ? file.length - 1 : line;
    const first = Math.max(0, current - ROWS + 1);
    ctx.font = "9px monospace";
    ctx.textAlign = "right";
    for (let i = first; i <= current; i++) {
      const y = TOP + (i - first) * LINE_H;
      const isCurrent = !full && i === line;
      if (isCurrent) {
        ctx.fillStyle = "#232637";
        ctx.fillRect(SIDEBAR, y - 3, CODE_W - SIDEBAR, LINE_H);
      }
      ctx.fillStyle = isCurrent ? "#a6accd" : "#4b5070";
      ctx.fillText(String(i + 1), SIDEBAR + GUTTER - 4, y + 6);

      const { indent, tokens } = file[i];
      const limit = isCurrent ? px : Infinity;
      let x = CODE_X + indent * 18;
      let used = 0;
      for (const t of tokens) {
        if (used >= limit) break;
        const w = Math.min(t.w, limit - used);
        ctx.fillStyle = t.color;
        ctx.fillRect(x, y, w, 6);
        x += t.w + 7;
        used += t.w + 7;
      }
      // Cursor piscando no fim do que já foi digitado
      if (isCurrent && Math.floor(clock * 2.2) % 2 === 0) {
        const cx = CODE_X + indent * 18 + Math.min(px, file[i].len);
        ctx.fillStyle = "#d0d3e2";
        ctx.fillRect(cx + 1, y - 2, 2, 10);
      }
    }
    texture.needsUpdate = true;
  }

  function tick(dt: number) {
    clock += dt;
    sinceDraw += dt;
    if (hold > 0) {
      hold -= dt;
      if (hold <= 0) {
        line = 0;
        px = 0;
      }
    } else {
      px += speed * dt;
      while (line < file.length && px >= file[line].len) {
        px -= file[line].len;
        line += 1;
      }
      if (line >= file.length) {
        line = file.length - 1;
        px = file[line].len;
        hold = 2; // segura o arquivo pronto um pouco e recomeça
      }
    }
    if (sinceDraw >= 0.05) {
      sinceDraw = 0;
      draw();
    }
  }

  draw();
  return { texture, tick, drawAll: () => draw(true) };
}

/** Céu noturno visto pela janela: degradê azul-arroxeado, estrelas e uma lua. */
function makeNightSky() {
  const [el, ctx] = canvas(256, 384);
  const r = rng(11);
  const g = ctx.createLinearGradient(0, 0, 0, el.height);
  g.addColorStop(0, "#0a0d24");
  g.addColorStop(0.6, "#1d2152");
  g.addColorStop(1, "#3b2f5c");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, el.width, el.height);
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = `rgba(255,255,240,${0.3 + r() * 0.7})`;
    const s = r() < 0.9 ? 1.2 : 2.2;
    ctx.fillRect(r() * el.width, r() * el.height * 0.85, s, s);
  }
  const moon = ctx.createRadialGradient(180, 80, 0, 180, 80, 60);
  moon.addColorStop(0, "rgba(255,248,225,0.45)");
  moon.addColorStop(1, "rgba(255,248,225,0)");
  ctx.fillStyle = moon;
  ctx.fillRect(110, 10, 140, 140);
  ctx.fillStyle = "#f6f0dc";
  ctx.beginPath();
  ctx.arc(180, 80, 22, 0, Math.PI * 2);
  ctx.fill();
  // Silhueta de prédios ao longe, com algumas janelas acesas.
  ctx.fillStyle = "#0b0c1a";
  let x = 0;
  while (x < el.width) {
    const w = 24 + r() * 40;
    const h = 40 + r() * 90;
    ctx.fillRect(x, el.height - h, w, h);
    ctx.fillStyle = "#ffcf7a";
    for (let wy = el.height - h + 8; wy < el.height - 6; wy += 12) {
      for (let wx = x + 5; wx < x + w - 6; wx += 9) if (r() < 0.18) ctx.fillRect(wx, wy, 3, 4);
    }
    ctx.fillStyle = "#0b0c1a";
    x += w + 2;
  }
  return toTexture(el);
}

function useDisposable(tex: CanvasTexture) {
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

export function useTopoTexture() {
  return useDisposable(useMemo(() => makeTopo(), []));
}

/** Textura de editor com código "rodando" em loop; parada (arquivo completo) se o sistema pede menos movimento. */
export function useLiveCodeTexture(seed: number) {
  const reduced = useReducedMotion();
  const live = useMemo(() => createLiveCode(seed), [seed]);
  useDisposable(live.texture);
  useEffect(() => {
    if (reduced) live.drawAll();
  }, [reduced, live]);
  useFrame((_, dt) => {
    if (!reduced) live.tick(Math.min(dt, 0.1));
  });
  return live.texture;
}

export function useNightSkyTexture() {
  return useDisposable(useMemo(() => makeNightSky(), []));
}
