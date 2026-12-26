import type { MarketChapterId, MarketResearch } from '@/api/models/market-research'
import { MARKET_CHAPTER_ORDER } from '@/pages/project-home/utils/market-chapters'

export function findChaptersNewerThanSummary(chapters: MarketResearch['chapters']): MarketChapterId[] {
  const { summary } = chapters
  if (!summary) return []

  return MARKET_CHAPTER_ORDER.filter((chapterId) => (chapters[chapterId]?.savedAt ?? '') > summary.savedAt)
}
