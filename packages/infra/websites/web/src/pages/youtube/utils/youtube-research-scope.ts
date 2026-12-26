import type { ResearchScope } from '@/layout/utils/research/research-scope'
import { CHAPTERS, type ScreenChapterId } from '@/pages/youtube/utils/chapters'
import { MARKET_LABELS } from '@/pages/youtube/utils/study-labels'

export const YOUTUBE_RESEARCH_SCOPE: ResearchScope<ScreenChapterId> = {
  chapters: CHAPTERS,
  externalChapterLabels: { market: 'Mercado, em Início', customers: 'Clientes, em Início' },
  markets: {
    home: { key: 'brazil', label: MARKET_LABELS.brazil },
    abroad: { key: 'abroad', label: MARKET_LABELS.abroad },
  },
}
