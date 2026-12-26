import type { MarketChapterId } from '@/api/models/market-research'
import type { ResearchChapterLink } from '@/layout/utils/research/research-scope'

export const MARKET_CHAPTERS: Record<MarketChapterId, ResearchChapterLink> = {
  summary: { anchor: 'resumo', label: 'Resumo' },
  market: { anchor: 'mercado', label: 'Mercado' },
  customers: { anchor: 'clientes', label: 'Clientes' },
  competitors: { anchor: 'concorrentes', label: 'Concorrentes' },
}

export const MARKET_CHAPTER_ORDER: MarketChapterId[] = ['summary', 'market', 'customers', 'competitors']

export const DISPLAYED_MARKET_CHAPTERS: MarketChapterId[] = ['market', 'customers']
