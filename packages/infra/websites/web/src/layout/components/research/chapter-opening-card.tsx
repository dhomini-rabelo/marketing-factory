import type { ReactNode } from 'react'
import { OpeningUnknowns, type OpeningUnknown } from '@/layout/components/research/opening-unknowns'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'
import { scrollToSection } from '@/layout/utils/scroll-to-section'

type ChapterOpeningCardProps = {
  question: string
  unknowns: OpeningUnknown[]
  parts?: ChapterPartLink[]
  children: ReactNode
}

export function ChapterOpeningCard({ question, unknowns, parts = [], children }: ChapterOpeningCardProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-3 bg-card p-4 shadow-1">
      <p className="text-[15px] font-bold">{question}</p>
      {children}
      {unknowns.length > 0 && <OpeningUnknowns unknowns={unknowns} />}
      {parts.length > 0 && (
        <nav aria-label={`Partes: ${question}`} className="flex flex-wrap gap-1.5 border-t border-line pt-2.5">
          {parts.map((part) => (
            <button
              key={part.id}
              type="button"
              className="rounded-full border border-line px-3 py-1 text-[12px] font-semibold text-brand hover:border-brand"
              onClick={() => scrollToSection(part.id)}
            >
              {part.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
