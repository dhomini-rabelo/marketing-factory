import type { MarketResearch } from '@/api/models/market-research'
import { MARKET_CHAPTER_ORDER, MARKET_CHAPTERS } from '@/pages/project-home/utils/market-chapters'

export function MissingChapters({ chapters }: { chapters: MarketResearch['chapters'] }) {
  const missing = MARKET_CHAPTER_ORDER.filter((chapterId) => chapters[chapterId] === null)

  if (missing.length === 0) return null

  return (
    <p role="note" className="rounded-2 bg-card px-4 py-3 text-sm font-semibold text-attention shadow-1">
      Pesquisa incompleta. Capítulos que faltam: {missing.map((chapterId) => MARKET_CHAPTERS[chapterId].label).join(', ')}.
    </p>
  )
}
