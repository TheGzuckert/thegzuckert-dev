import Link from 'next/link'
import { ArrowUpRight, Briefcase } from 'lucide-react'
import { SectionHeader } from '@/components/layout/section-header'
import { Card } from '@/components/card-job/card'
import { Trabalhos } from '@/mocks/trabalhos'

// Ano de início = o mais antigo entre as datas "Mmm AAAA - ..." dos trabalhos.
const since = Math.min(
  ...Trabalhos.map((t) => Number(t.date.match(/\d{4}/)?.[0] ?? Infinity)),
)

export function Experience() {
  return (
    <section
      id="work"
      className="min-w-0 scroll-mt-24 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16"
    >
      {/* Coluna da esquerda: acompanha a rolagem no desktop */}
      <div className="mb-8 space-y-5 self-start lg:sticky lg:top-28 lg:mb-0">
        <SectionHeader icon={Briefcase} title="Experiências Profissionais" />
        <p className="font-mono text-label-sm uppercase tracking-widest text-on-surface-variant">
          {Trabalhos.length} empresas · desde {since}
        </p>
        <p className="text-body-md text-on-surface-variant">
          Do open source a produtos em produção: front-end com React e Next.js,
          APIs em Laravel e Node e microsserviços em Go.
        </p>
        <Link
          href="/GustavoCurriculo.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 font-mono text-xs text-on-surface-variant transition-colors hover:border-foreground/30 hover:text-foreground"
        >
          Ver currículo
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="relative space-y-6 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:-translate-x-1/2 before:bg-border">
        {Trabalhos.map((trabalho, index) => (
          <Card
            key={trabalho.id}
            company={trabalho.company}
            date={trabalho.date}
            title={trabalho.title}
            location={trabalho.location}
            image={trabalho.image}
            fallbackImage={trabalho.fallbackImage}
            isFirst={index === 0}
            isLast={index === Trabalhos.length - 1}
          />
        ))}
      </div>
    </section>
  )
}
