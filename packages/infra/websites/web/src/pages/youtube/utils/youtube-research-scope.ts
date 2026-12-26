import type { ChapterId } from '@/api/models/youtube-research-chapters'
import type { ResearchScope } from '@/layout/utils/research/research-scope'
import { CHAPTERS } from '@/pages/youtube/utils/chapters'
import { MARKET_LABELS } from '@/pages/youtube/utils/study-labels'

export const YOUTUBE_RESEARCH_SCOPE: ResearchScope<ChapterId> = {
  chapters: CHAPTERS,
  markets: {
    home: { key: 'brazil', label: MARKET_LABELS.brazil },
    abroad: { key: 'abroad', label: MARKET_LABELS.abroad },
  },
}
