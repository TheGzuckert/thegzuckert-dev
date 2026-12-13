import { Layers } from 'lucide-react'
import { SectionHeader } from '@/components/layout/section-header'
import { CardTec } from '@/components/card-tecnologies/cardTec'
import { Tecnologia } from '@/mocks/tecnologias'

export function Technologies() {
  return (
    <section id="stack" className="scroll-mt-24 space-y-6 lg:col-span-7">
      <SectionHeader icon={Layers} title="Principais Tecnologias" />

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {Tecnologia.map((tecnologia) => (
          <CardTec
            key={tecnologia.id}
            name={tecnologia.name}
            title={tecnologia.title}
            image={tecnologia.image}
            fallbackImage={tecnologia.fallbackImage}
          />
        ))}
      </div>
    </section>
  )
}
