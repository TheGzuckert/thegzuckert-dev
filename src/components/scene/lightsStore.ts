import { useRef, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Estado das luzes e das cortinas do quarto. Store externo (fora do React) para o HUD,
 * que fica fora do Canvas, e a cena lerem o mesmo valor.
 */
export const LIGHT_IDS = ["deskLamp", "floorLamp", "bedLamp", "ledStrip", "hexPanels", "bedGlow"] as const;
export type LightId = (typeof LIGHT_IDS)[number];

type State = { lights: Record<LightId, boolean>; curtainsOpen: boolean; doorOpen: boolean };

let state: State = {
  lights: { deskLamp: true, floorLamp: true, bedLamp: true, ledStrip: true, hexPanels: true, bedGlow: true },
  curtainsOpen: true,
  doorOpen: false,
};
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

const get = () => state;

function useStore<T>(select: (s: State) => T) {
  return useSyncExternalStore(subscribe, () => select(get()), () => select(get()));
}

export function toggleLight(id: LightId) {
  set({ ...state, lights: { ...state.lights, [id]: !state.lights[id] } });
}

export function setAllLights(on: boolean) {
  const lights = Object.fromEntries(LIGHT_IDS.map((id) => [id, on])) as Record<LightId, boolean>;
  set({ ...state, lights });
}

export function toggleCurtains() {
  set({ ...state, curtainsOpen: !state.curtainsOpen });
}

export function toggleDoor() {
  set({ ...state, doorOpen: !state.doorOpen });
}

export function useDoorOpen() {
  return useStore((s) => s.doorOpen);
}

export function useLight(id: LightId) {
  return useStore((s) => s.lights[id]);
}

export function useAnyLightOn() {
  return useStore((s) => LIGHT_IDS.some((id) => s.lights[id]));
}

/** Fração (0..1) das luzes acesas. */
export function useLitFraction() {
  return useStore((s) => LIGHT_IDS.filter((id) => s.lights[id]).length / LIGHT_IDS.length);
}

export function useCurtainsOpen() {
  return useStore((s) => s.curtainsOpen);
}

/**
 * Valor 0..1 que persegue `target` suavemente a cada frame (instantâneo com reduced motion).
 * Devolve um ref para ser lido dentro de outro useFrame, sem re-render.
 */
export function useFade(target: number, speed = 6) {
  const reduced = useReducedMotion();
  const v = useRef(target);
  useFrame((_, delta) => {
    v.current = reduced ? target : v.current + (target - v.current) * Math.min(1, delta * speed);
  }, -1); // roda antes dos consumidores
  return v;
}
