import type { YoutubeResearch } from '@/api/models/youtube-research'
import { ResearchDocument } from '@/layout/components/research/research-document'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { YoutubeResearchPromptPanel } from '@/pages/youtube/components/advanced-research/research-prompts/youtube-research-prompt-panel'
import { ChannelChapter } from '@/pages/youtube/components/chapters/channel/channel-chapter'
import { CompetitorsChapter } from '@/pages/youtube/components/chapters/competitors/competitors-chapter'
import { ContentChapter } from '@/pages/youtube/components/chapters/content/content-chapter'
import { CreatorsChapter } from '@/pages/youtube/components/chapters/creators/creators-chapter'
import { OpportunitiesChapter } from '@/pages/youtube/components/chapters/opportunities/opportunities-chapter'
import { SummaryChapter } from '@/pages/youtube/components/chapters/summary/summary-chapter'
import { TopicsChapter } from '@/pages/youtube/components/chapters/topics/topics-chapter'
import { CHAPTERS } from '@/pages/youtube/utils/chapters'

export function ResearchChapters({ research }: { research: YoutubeResearch }) {
  const chapters = research.topics ? Object.values(CHAPTERS) : Object.values(CHAPTERS).filter((chapter) => chapter !== CHAPTERS.topics)

  return (
    <ResearchDocument
      chapters={chapters}
      barContent={
        <>
          <span>
            Coletada em <b>{formatCalendarDate(research.collectedAt)}</b>
          </span>
          <span>
            · {formatNumber(research.sample.videosRead)} {research.topics ? 'vídeos com ficha completa' : 'vídeos lidos'}
          </span>
          <span>· {formatNumber(research.sample.commentsAnalyzed)} comentários</span>
        </>
      }
    >
      <YoutubeResearchPromptPanel research={research} />
      <SummaryChapter research={research} />
      <TopicsChapter research={research} />
      <CompetitorsChapter research={research} />
      <ChannelChapter research={research} />
      <ContentChapter research={research} />
      <CreatorsChapter research={research} />
      <OpportunitiesChapter research={research} />
    </ResearchDocument>
  )
}
