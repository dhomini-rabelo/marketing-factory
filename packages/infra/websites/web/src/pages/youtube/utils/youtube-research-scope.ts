import type { HomeMarket } from '@/api/models/market-research'
import type { ChapterId } from '@/api/models/youtube-research-chapters'
import type { ResearchScope } from '@/layout/utils/research/research-scope'
import { CHAPTERS } from '@/pages/youtube/utils/chapters'

export function buildYoutubeResearchScope(homeMarket: HomeMarket): ResearchScope<ChapterId> {
  return {
    chapters: CHAPTERS,
    markets: {
      home: { key: 'home', label: homeMarket.name },
      abroad: { key: 'abroad', label: 'Exterior' },
    },
  }
}
