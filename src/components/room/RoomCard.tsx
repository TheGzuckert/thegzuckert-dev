"use client";

import { useCallback } from "react";
import dynamic from "next/dynamic";
import type { SectionId } from "@/components/scene/Room";
import { LightSwitch } from "@/components/room/LightSwitch";
import { Hint } from "@/components/room/Hint";

// Three.js só roda no browser → pula o SSR do canvas.
const Scene = dynamic(() => import("@/components/scene/Scene"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center font-mono text-xs text-stone-500">Carregando o quarto…</div>,
});

/** Quarto 3D emoldurado no estilo dos cards do portfólio. Objetos clicáveis rolam até as seções da página. */
export function RoomCard() {
  const goTo = useCallback((id: SectionId) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }, []);

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-border bg-card p-1 md:h-[560px]">
      <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#111112]">
        <Scene onOpen={goTo} />
        <LightSwitch />
        <Hint />
      </div>
    </div>
  );
}
