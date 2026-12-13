"use client";

import { setAllLights, useAnyLightOn } from "@/components/scene/lightsStore";

/** Interruptor geral: apaga tudo se alguma luz estiver acesa, senão acende tudo. */
export function LightSwitch() {
  const on = useAnyLightOn();
  return (
    <button
      onClick={() => setAllLights(!on)}
      aria-pressed={on}
      aria-label={on ? "Apagar as luzes" : "Acender as luzes"}
      title={on ? "Apagar as luzes" : "Acender as luzes"}
      className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-stone-800/80 text-stone-200 backdrop-blur hover:bg-stone-700"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill={on ? "#ffc98a" : "none"} stroke={on ? "#ffc98a" : "currentColor"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M9 18h6M10 21h4" fill="none" />
        <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" fillOpacity={0.35} />
      </svg>
    </button>
  );
}
