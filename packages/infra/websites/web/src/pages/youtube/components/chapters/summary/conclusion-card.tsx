import { useState } from 'react'
import type { SummaryChapter } from '@/api/models/youtube-research-chapters'
import { formatCount } from '@/pages/seo/utils/format-count'
import { EvidenceItem } from '@/pages/youtube/components/study/evidence-item'
import { CHAPTERS } from '@/pages/youtube/utils/chapters'
import { scrollToSection } from '@/pages/youtube/utils/scroll-to-section'
import { CERTAINTY_LABELS, MARKET_LABELS } from '@/pages/youtube/utils/study-labels'

type ConclusionCardProps = {
  position: number
  conclusion: SummaryChapter['conclusions'][number]
}

export function ConclusionCard({ position, conclusion }: ConclusionCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const chapterIds = [...new Set(conclusion.evidences.map((evidence) => evidence.chapterId))]

  return (
    <li className="grid grid-cols-[24px_minmax(0,1fr)] gap-2 rounded-3 bg-card p-3.5 shadow-1">
      <span className="font-brand text-[18px] font-extrabold text-brand">{position}</span>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 break-words">
        <p className="text-[14.5px] font-semibold leading-snug">{conclusion.text}</p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-2">
          <span className="rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-bold text-card">
            {conclusion.markets.map((market) => MARKET_LABELS[market]).join(' e ')}
          </span>
          <span>certeza {CERTAINTY_LABELS[conclusion.certainty]}</span>
          <span>· ver no capítulo:</span>
          {chapterIds.map((chapterId) => (
            <button key={chapterId} type="button" className="font-bold text-brand" onClick={() => scrollToSection(CHAPTERS[chapterId].anchor)}>
              {CHAPTERS[chapterId].label}
            </button>
          ))}
          <button type="button" aria-expanded={isOpen} className="font-bold text-brand" onClick={() => setIsOpen((current) => !current)}>
            · {formatCount(conclusion.evidences.length, 'evidência', 'evidências')} {isOpen ? '▾' : '▸'}
          </button>
        </p>
        {isOpen && (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-3 border-t border-line pt-2.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {conclusion.evidences.map((evidence, index) => (
              <li key={index} className="grid content-start gap-1">
                <p className="text-[11px] font-bold uppercase text-ink-3">{CHAPTERS[evidence.chapterId].label}</p>
                <EvidenceItem evidence={evidence} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}
