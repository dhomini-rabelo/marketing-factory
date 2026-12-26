import type { HomeMarket } from '@/api/models/market-research'
import type { ResearchScope } from '@/layout/utils/research/research-scope'
import { CHAPTERS, type ScreenChapterId } from '@/pages/youtube/utils/chapters'

export function buildYoutubeResearchScope(homeMarket: HomeMarket): ResearchScope<ScreenChapterId> {
  return {
    chapters: CHAPTERS,
    externalChapterLabels: { market: 'Mercado, em Início', customers: 'Clientes, em Início' },
    markets: {
      home: { key: 'home', label: homeMarket.name },
      abroad: { key: 'abroad', label: 'Exterior' },
    },
  }
}
