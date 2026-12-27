import { useState } from 'react'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { CompetitorAccordionItem } from '@/pages/youtube/components/chapters/competitors/competitor-accordion-item'

export function CompetitorAccordion({ research }: { research: YoutubeResearch }) {
  const [openName, setOpenName] = useState<string | null>(null)

  if (research.competitors.length === 0) return <p className="text-[12.5px] text-ink-3">Nenhum concorrente na pesquisa.</p>

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      {research.competitors.map((competitor) => (
        <CompetitorAccordionItem
          key={competitor.name}
          competitor={competitor}
          research={research}
          isOpen={openName === competitor.name}
          onToggle={() => setOpenName((current) => (current === competitor.name ? null : competitor.name))}
        />
      ))}
    </div>
  )
}
