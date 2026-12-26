import type { YoutubeResearch } from '@/api/models/youtube-research'
import { ChannelCasesTable } from '@/pages/youtube/components/chapters/channel/channel-cases-table'
import { ChannelMeasuresTable } from '@/pages/youtube/components/chapters/channel/channel-measures-table'
import { SearchExplorer } from '@/pages/youtube/components/chapters/channel/search-explorer'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import { OPEN_ROW_NOTE } from '@/layout/utils/research/research-labels'
import { buildYoutubeResearchScope } from '@/pages/youtube/utils/youtube-research-scope'

const CHANNEL_PARTS = [
  { id: 'canal-peso', label: 'Peso na escolha' },
  { id: 'canal-estudos', label: 'O que os estudos medem' },
  { id: 'canal-busca', label: 'Quem ocupa a busca' },
  { id: 'canal-casos', label: 'Casos de software' },
]

export function ChannelChapter({ research }: { research: YoutubeResearch }) {
  const { channel } = research.chapters

  return (
    <ChapterSection chapterId="channel" scope={buildYoutubeResearchScope(research.homeMarket)}>
      <ChapterOpening opening={channel.opening} parts={CHANNEL_PARTS} />
      <ChapterPart id="canal-peso" title="Peso na escolha">
        <FindingPair findings={channel.influence} />
      </ChapterPart>
      <ChapterPart id="canal-estudos" title="O que os estudos medem" note={OPEN_ROW_NOTE}>
        <ChannelMeasuresTable measures={channel.measures} />
      </ChapterPart>
      <ChapterPart id="canal-busca" title="Quem ocupa a busca">
        <FindingPair findings={channel.searchOccupation} />
        <SearchExplorer searches={research.searches} suggestions={research.suggestions} />
      </ChapterPart>
      <ChapterPart id="canal-casos" title="Casos de software" note={OPEN_ROW_NOTE}>
        <ChannelCasesTable cases={channel.cases} />
      </ChapterPart>
    </ChapterSection>
  )
}
