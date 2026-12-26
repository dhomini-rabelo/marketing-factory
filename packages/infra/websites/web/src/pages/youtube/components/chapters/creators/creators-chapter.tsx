import type { YoutubeResearch } from '@/api/models/youtube-research'
import { CreatorExplorer } from '@/pages/youtube/components/chapters/creators/creator-explorer'
import { CreatorProfileCounts } from '@/pages/youtube/components/chapters/creators/creator-profile-counts'
import { PaymentsTable } from '@/pages/youtube/components/chapters/creators/payments-table'
import { Sponsorship } from '@/pages/youtube/components/chapters/creators/sponsorship'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'
import { OPEN_ROW_NOTE } from '@/layout/utils/research/research-labels'
import { buildYoutubeResearchScope } from '@/pages/youtube/utils/youtube-research-scope'

const CREATORS_PARTS: ChapterPartLink[] = [
  { id: 'criadores-tipos', label: 'Quem são' },
  { id: 'criadores-ganhos', label: 'Como ganham' },
  { id: 'criadores-pagamentos', label: 'Quanto se paga' },
  { id: 'criadores-lista', label: 'Todos os criadores' },
]

export function CreatorsChapter({ research }: { research: YoutubeResearch }) {
  const { creators } = research.chapters

  return (
    <ChapterSection chapterId="creators" scope={buildYoutubeResearchScope(research.homeMarket)}>
      <ChapterOpening opening={creators.opening} parts={CREATORS_PARTS} />
      <ChapterPart id="criadores-tipos" title="Quem são">
        <FindingPair findings={creators.types} />
        <CreatorProfileCounts creators={research.creators} />
      </ChapterPart>
      <ChapterPart id="criadores-ganhos" title="Como ganham">
        <FindingPair findings={creators.earnings} />
        <Sponsorship videos={research.videos} />
      </ChapterPart>
      <ChapterPart id="criadores-pagamentos" title="Quanto se paga" note={OPEN_ROW_NOTE}>
        <PaymentsTable payments={creators.payments} />
      </ChapterPart>
      <ChapterPart id="criadores-lista" title="Todos os criadores">
        <CreatorExplorer creators={research.creators} />
      </ChapterPart>
    </ChapterSection>
  )
}
