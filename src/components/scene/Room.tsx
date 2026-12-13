"use client";

import { Clickable } from "@/components/scene/Clickable";
import { DESK_H, DOOR, HALF, QUARTER } from "@/components/scene/constants";
import { Walls } from "@/components/scene/structure/Walls";
import { CheckerFloor } from "@/components/scene/structure/CheckerFloor";
import { RoundRug, Rug } from "@/components/scene/structure/Rug";
import { LDesk } from "@/components/scene/furniture/LDesk";
import { OfficeChair } from "@/components/scene/furniture/OfficeChair";
import { DoubleBed, Nightstand } from "@/components/scene/furniture/DoubleBed";
import { MacBookPro } from "@/components/scene/props/MacBookPro";
import { ClosedLaptop } from "@/components/scene/props/ClosedLaptop";
import { Monitor } from "@/components/scene/props/Monitor";
import { DeskMat, HeadphoneStand, Keyboard, Mouse, Mug } from "@/components/scene/props/DeskGear";
import { Lamp } from "@/components/scene/props/Lamp";
import { Plant } from "@/components/scene/props/Plant";
import { WallArt } from "@/components/scene/props/WallArt";
import { CatLife } from "@/components/scene/props/CatLife";
import { BirdWander } from "@/components/scene/props/BirdWander";
import { toggleCurtains, toggleDoor, toggleLight } from "@/components/scene/lightsStore";
import { Door } from "@/components/scene/props/Door";
import { BedsideLamp } from "@/components/scene/props/BedsideLamp";
import { BirdCage } from "@/components/scene/props/BirdCage";
import { Window } from "@/components/scene/props/Window";
import { FloorLamp } from "@/components/scene/props/FloorLamp";
import { FloorCushion, Pouf } from "@/components/scene/props/Pouf";
import { CatBasket } from "@/components/scene/props/CatBasket";
import { WallClock } from "@/components/scene/props/WallClock";
import { WallShelf } from "@/components/scene/furniture/WallShelf";
import { LedStrip } from "@/components/scene/lighting/LedStrip";
import { BedGlow } from "@/components/scene/lighting/BedGlow";
import { HexPanels } from "@/components/scene/lighting/HexPanels";

/**
 * Quarto feito com primitivas (1 unidade = 1 metro), baseado na foto do setup real.
 * Paredes: fundo (z = -2) e esquerda (x = -2). A câmera fica no lado aberto (+x, +z).
 * Mesa em L no canto fundo-esquerdo, cama de casal à direita na parede do fundo.
 * Este arquivo só posiciona as peças; cada uma vive no seu próprio componente.
 */
/** Seções da página para onde os objetos clicáveis do quarto levam. */
export type SectionId = "about" | "work" | "contact";

export function Room({ onOpen }: { onOpen: (id: SectionId) => void }) {
  return (
    <group>
      <CheckerFloor />
      <Walls />

      {/* Tapete sob a ala lateral */}
      <group position={[-1.15, 0, -0.65]}>
        <Rug />
      </group>

      {/* ── Mesa em L ── */}
      <group position={[-HALF, 0, -HALF]}>
        <LDesk />
        <Clickable onClick={() => toggleLight("ledStrip")} hoverScale={1}>
          <LedStrip />
        </Clickable>
      </group>

      {/* Quina do L: luminária (clique liga/desliga) */}
      <Clickable onClick={() => toggleLight("deskLamp")} position={[-1.78, DESK_H, -1.78]}>
        <Lamp />
      </Clickable>

      {/* Ala longa: notebook fechado, MacBook, planta */}
      <group position={[-1.42, DESK_H, -1.78]}>
        <ClosedLaptop />
      </group>
      <Clickable onClick={() => onOpen("about")} position={[-0.98, DESK_H, -1.72]} rotation={[0, -0.08, 0]}>
        <MacBookPro />
      </Clickable>
      <group position={[-0.58, DESK_H, -1.78]}>
        <Plant />
      </group>

      {/* Painel de hexágonos LED na parede esquerda, acima do monitor */}
      <Clickable onClick={() => toggleLight("hexPanels")} position={[-HALF + 0.005, 1.75, -0.8]} rotation={[0, QUARTER, 0]}>
        <HexPanels />
      </Clickable>

      {/* Ala lateral: monitor, desk mat, teclado, mouse (usuário olha para -x) */}
      <Clickable onClick={() => onOpen("work")} position={[-1.83, DESK_H, -0.8]} rotation={[0, QUARTER, 0]}>
        <Monitor />
      </Clickable>
      <group position={[-1.62, DESK_H, -0.72]} rotation={[0, QUARTER, 0]}>
        <DeskMat />
      </group>
      <group position={[-1.6, DESK_H + 0.003, -0.82]} rotation={[0, QUARTER, 0]}>
        <Keyboard />
      </group>
      <group position={[-1.58, DESK_H + 0.003, -0.42]} rotation={[0, QUARTER, 0]}>
        <Mouse />
      </group>

      <group position={[-1.0, 0, -0.75]} rotation={[0, -1.9, 0]}>
        <OfficeChair />
      </group>

      {/* ── Cama de casal (com a calopsita passeando no pé) + criado-mudo ── */}
      <group position={[1.15, 0, -0.98]}>
        <DoubleBed />
        <BirdWander />
      </group>
      {/* Gatinha: dorme na cama, desce pro cesto, dorme lá e volta (em ciclo) */}
      <CatLife />
      <group position={[0, 0, -1.79]}>
        <Nightstand />
      </group>
      {/* Abajur no criado-mudo, ao lado da cama */}
      <Clickable onClick={() => toggleLight("bedLamp")} position={[0.05, 0.48, -1.82]}>
        <BedsideLamp />
      </Clickable>

      {/* Quadro acima da cama → Contato */}
      <Clickable onClick={() => onOpen("contact")} position={[1.15, 1.55, -HALF + 0.02]}>
        <WallArt />
      </Clickable>
      {/* LED roxo atrás da cabeceira */}
      <Clickable onClick={() => toggleLight("bedGlow")} hoverScale={1} position={[1.15, 1.07, -HALF + 0.012]}>
        <BedGlow />
      </Clickable>

      {/* ── Parede do fundo: janela noturna (entre a mesa e a cama) e prateleira sobre a mesa ── */}
      <Clickable onClick={toggleCurtains} hoverScale={1.03} position={[-0.02, 1.5, -HALF]}>
        <Window />
      </Clickable>
      <group position={[-1.15, 1.42, -HALF]}>
        <WallShelf />
      </group>

      {/* Mesa mais "habitada": caneca e fone */}
      <group position={[-1.22, DESK_H, -1.6]}>
        <Mug />
      </group>
      <group position={[-1.78, DESK_H, -0.25]} rotation={[0, QUARTER, 0]}>
        <HeadphoneStand />
      </group>

      {/* ── Parede esquerda: porta (clique abre/fecha) ── */}
      <Clickable onClick={toggleDoor} hoverScale={1} position={[-HALF, 0, DOOR.z]}>
        <Door />
      </Clickable>

      {/* ── Parede esquerda, frente: relógio ── */}
      <group position={[-HALF + 0.005, 1.6, 1.72]} rotation={[0, QUARTER, 0]}>
        <WallClock />
      </group>

      {/* ── Canto de estar na frente: tapete redondo, pufe e almofadas; luminária de arco no canto oposto, ao pé da cama ── */}
      <group position={[-0.35, 0, 1.0]}>
        <RoundRug />
      </group>
      <group position={[-0.05, 0, 1.1]}>
        <Pouf />
      </group>
      <group position={[-0.7, 0, 1.35]} rotation={[0, 0.35, 0]}>
        <FloorCushion />
      </group>
      <group position={[-0.62, 0.1, 1.3]} rotation={[0.08, 0.9, 0.05]}>
        <FloorCushion color="#7a3b3b" />
      </group>
      <Clickable onClick={() => toggleLight("floorLamp")} hoverScale={1} position={[1.45, 0, 1.25]} rotation={[0, -Math.PI * 0.75, 0]}>
        <FloorLamp />
      </Clickable>

      {/* Gaiolinha da calopsita no chão, à frente do pé da cama */}
      <group position={[1.5, 0, 0.35]} rotation={[0, -0.35, 0]}>
        <BirdCage />
      </group>

      {/* Cesto da gata ao pé da cama */}
      <group position={[0.2, 0, 0.35]}>
        <CatBasket />
      </group>
    </group>
  );
}
