import type { YoutubeResearch } from '@/api/models/youtube-research'
import { ResearchDocument } from '@/layout/components/research/research-document'
import { formatCalendarDate, formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ChannelChapter } from '@/pages/youtube/components/chapters/channel/channel-chapter'
import { CompetitorsChapter } from '@/pages/youtube/components/chapters/competitors/competitors-chapter'
import { ContentChapter } from '@/pages/youtube/components/chapters/content/content-chapter'
import { CreatorsChapter } from '@/pages/youtube/components/chapters/creators/creators-chapter'
import { CustomersChapter } from '@/pages/youtube/components/chapters/customers/customers-chapter'
import { MarketChapter } from '@/pages/youtube/components/chapters/market/market-chapter'
import { OpportunitiesChapter } from '@/pages/youtube/components/chapters/opportunities/opportunities-chapter'
import { SummaryChapter } from '@/pages/youtube/components/chapters/summary/summary-chapter'
import { CHAPTERS } from '@/pages/youtube/utils/chapters'

export function ResearchChapters({ research }: { research: YoutubeResearch }) {
  return (
    <ResearchDocument
      chapters={Object.values(CHAPTERS)}
      barContent={
        <>
          <span>
            Coletada em <b>{formatCalendarDate(research.collectedAt)}</b>
          </span>
          <span>· {formatNumber(research.sample.videosRead)} vídeos lidos</span>
          <span>· {formatNumber(research.sample.commentsAnalyzed)} comentários</span>
        </>
      }
    >
      <SummaryChapter research={research} />
      <MarketChapter research={research} />
      <CustomersChapter research={research} />
      <CompetitorsChapter research={research} />
      <ChannelChapter research={research} />
      <ContentChapter research={research} />
      <CreatorsChapter research={research} />
      <OpportunitiesChapter research={research} />
    </ResearchDocument>
  )
}
