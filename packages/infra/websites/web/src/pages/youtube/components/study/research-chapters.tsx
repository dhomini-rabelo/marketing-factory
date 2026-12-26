import type { YoutubeResearch } from '@/api/models/youtube-research'
import { formatCalendarDate, formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ChannelChapter } from '@/pages/youtube/components/chapters/channel/channel-chapter'
import { CompetitorsChapter } from '@/pages/youtube/components/chapters/competitors/competitors-chapter'
import { ContentChapter } from '@/pages/youtube/components/chapters/content/content-chapter'
import { CreatorsChapter } from '@/pages/youtube/components/chapters/creators/creators-chapter'
import { CustomersChapter } from '@/pages/youtube/components/chapters/customers/customers-chapter'
import { MarketChapter } from '@/pages/youtube/components/chapters/market/market-chapter'
import { OpportunitiesChapter } from '@/pages/youtube/components/chapters/opportunities/opportunities-chapter'
import { SummaryChapter } from '@/pages/youtube/components/chapters/summary/summary-chapter'
import { ChapterNav } from '@/pages/youtube/components/study/chapter-nav'

export function ResearchChapters({ research }: { research: YoutubeResearch }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-5 break-words [contain:inline-size]">
      <ChapterNav>
        <span>
          Coletada em <b>{formatCalendarDate(research.collectedAt)}</b>
        </span>
        <span>· {formatNumber(research.sample.videosRead)} vídeos lidos</span>
        <span>· {formatNumber(research.sample.commentsAnalyzed)} comentários</span>
      </ChapterNav>
      <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-8">
        <SummaryChapter research={research} />
        <MarketChapter research={research} />
        <CustomersChapter research={research} />
        <CompetitorsChapter research={research} />
        <ChannelChapter research={research} />
        <ContentChapter research={research} />
        <CreatorsChapter research={research} />
        <OpportunitiesChapter research={research} />
      </div>
    </div>
  )
}
