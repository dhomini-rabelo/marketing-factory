import { useContext, type ReactNode } from 'react'
import { EmbeddedDetailContext } from '@/pages/youtube/components/competitor/embedded-detail-context'

type DetailSectionProps = {
  position: number
  title: string
  note: ReactNode
  children: ReactNode
}

export function DetailSection({ position, title, note, children }: DetailSectionProps) {
  const Heading = useContext(EmbeddedDetailContext) ? 'h5' : 'h3'

  return (
    <section data-secao={title} className="mt-2.5 overflow-hidden rounded-3 bg-card shadow-1">
      <header className="flex items-center gap-2.5 px-4 py-2">
        <span className="grid size-[22px] place-items-center rounded-full bg-brand text-xs font-bold text-on-brand">{position}</span>
        <Heading className="text-[15px] font-bold">{title}</Heading>
        <span className="text-xs text-ink-3">{note}</span>
      </header>
      {children}
    </section>
  )
}
