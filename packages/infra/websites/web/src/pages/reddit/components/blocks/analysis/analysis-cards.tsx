import { AnalysisCardItem } from '@/pages/reddit/components/blocks/analysis/analysis-card-item'
import type { AnalysisCard } from '@/pages/reddit/utils/research-view'

type AnalysisCardsProps = {
  cards: AnalysisCard[]
}

export function AnalysisCards({ cards }: AnalysisCardsProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] gap-3">
      {cards.map((card) => (
        <AnalysisCardItem key={card.number} card={card} />
      ))}
    </div>
  )
}
