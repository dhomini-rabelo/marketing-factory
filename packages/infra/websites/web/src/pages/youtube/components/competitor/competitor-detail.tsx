import type { YoutubeCompetitor, YoutubeResearch } from '@/api/models/youtube-research'
import { ChannelNumbers } from '@/pages/youtube/components/competitor/channel-numbers'
import { CommentsSection } from '@/pages/youtube/components/competitor/comments-section'
import { CompetitorHeader } from '@/pages/youtube/components/competitor/competitor-header'
import { MentionsSection } from '@/pages/youtube/components/competitor/mentions-section'
import { OfficialVideosSection } from '@/pages/youtube/components/competitor/official-videos-section'
import { StatementsSection } from '@/pages/youtube/components/competitor/statements-section'

export type CompetitorDetailProps = {
  competitor: YoutubeCompetitor
  research: YoutubeResearch
}

export function CompetitorDetail({ competitor, research }: CompetitorDetailProps) {
  const outlierNotes = research.notes.outliers.filter((note) => note.title === competitor.name.split('.')[0])

  return (
    <div data-secao="aba-concorrente" data-competitor={competitor.name}>
      <CompetitorHeader competitor={competitor} collectedAt={research.collectedAt} />
      <ChannelNumbers competitor={competitor} />
      <OfficialVideosSection group="outliers" competitor={competitor} notes={outlierNotes} />
      <OfficialVideosSection group="everyday" competitor={competitor} />
      <MentionsSection competitor={competitor} research={research} />
      <StatementsSection competitor={competitor} research={research} />
      <CommentsSection competitor={competitor} research={research} />
    </div>
  )
}
