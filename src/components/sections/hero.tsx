'use client'

import Link from 'next/link'
import { ArrowDown, Moon, Sun } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SpotifyNowPlayingWidget } from '@/components/spotify/now-playing-widget'
import { ScrambleText } from '@/components/effects/scramble-text'
import { RoomCard } from '@/components/room/RoomCard'

type HeroProps = {
  darkmode: boolean
  onToggleDarkMode: (event: React.MouseEvent<HTMLButtonElement>) => void
}

export function Hero({ darkmode, onToggleDarkMode }: HeroProps) {
  return (
    <section
      id="about"
      className="grid scroll-mt-24 grid-cols-1 items-center gap-10 pb-4 pt-2 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12 md:pb-6 md:pt-4"
    >
      <div className="z-10 min-w-0 space-y-8">
        <div className="inline-flex items-center space-x-2 rounded-full border border-border bg-surface-container px-3 py-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="font-mono text-label-sm uppercase tracking-widest text-on-surface-variant">
            Available for new opportunities
          </span>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tighter text-foreground sm:text-4xl md:text-5xl lg:text-[3.25rem]">
            <ScrambleText words={['GUSTAVO', 'ZUCKERT']} />
          </h1>
          <h2 className="text-3xl font-light text-on-surface-variant md:text-headline-xl">
            Fullstack Developer
          </h2>
        </div>

        <p className="max-w-2xl text-body-lg leading-relaxed text-on-surface-variant">
          Atualmente, trabalho como desenvolvedor na YUV e, no meu
          dia a dia, sou responsável por implementar Novas Funcionalidades, Criação de Telas Responsivas,
          Corrigir Bugs, Desenvolver APIs com Laravel e dar Manutenção em Microserviços com Go. Como profissional, sou
          apaixonado por tecnologia e estou sempre buscando aprender novas
          stacks e frameworks para aprimorar minhas habilidades como
          desenvolvedor.
        </p>

        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pt-4">
          <Button
            asChild
            className="h-9 shrink-0 gap-1.5 rounded-md bg-foreground px-3 font-mono text-xs text-background hover:bg-foreground/90 hover:text-background"
          >
            <Link href="#work">
              View Work
              <ArrowDown className="h-3.5 w-3.5" />
            </Link>
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={onToggleDarkMode}
            className="h-9 w-9 shrink-0 rounded-md"
            aria-label={darkmode ? 'Ativar modo claro' : 'Ativar modo escuro'}
          >
            {darkmode ? (
              <Sun className="h-4 w-4 text-on-surface-variant" />
            ) : (
              <Moon className="h-4 w-4 text-on-surface-variant" />
            )}
          </Button>
          <Badge
            variant="outline"
            className="h-9 shrink-0 rounded-md px-3 py-1 font-mono text-xs text-on-surface-variant"
          >
            TheGzuckert
          </Badge>
          <Badge
            variant="outline"
            className="h-9 shrink-0 rounded-md px-3 py-1 font-mono text-xs text-on-surface-variant"
          >
            IFSP
          </Badge>
        </div>

        <div className="max-w-sm">
          <SpotifyNowPlayingWidget />
        </div>
      </div>

      {/* Quarto 3D no lugar da foto */}
      <RoomCard />
    </section>
  )
}
