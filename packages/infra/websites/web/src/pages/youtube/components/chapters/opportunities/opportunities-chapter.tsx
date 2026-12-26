import type { YoutubeResearch } from '@/api/models/youtube-research'
import { CrossReadingTable } from '@/layout/components/research/cross-reading-table'
import { SpaceList } from '@/layout/components/research/space-list'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'
import { OPEN_ROW_NOTE } from '@/layout/utils/research/research-labels'
import { buildCrossReadingRows } from '@/pages/youtube/utils/build-cross-reading-rows'
import { buildYoutubeResearchScope } from '@/pages/youtube/utils/youtube-research-scope'

const OPPORTUNITIES_PARTS: ChapterPartLink[] = [
  { id: 'oportunidades-leitura', label: 'Leitura cruzada' },
  { id: 'oportunidades-espacos', label: 'Espaços do mercado' },
]

export function OpportunitiesChapter({ research }: { research: YoutubeResearch }) {
  const { opportunities } = research.chapters

  return (
    <ChapterSection chapterId="opportunities" scope={buildYoutubeResearchScope(research.homeMarket)}>
      <ChapterOpening opening={opportunities.opening} parts={OPPORTUNITIES_PARTS} />
      <ChapterPart id="oportunidades-leitura" title="Leitura cruzada" note={OPEN_ROW_NOTE}>
        <CrossReadingTable rows={buildCrossReadingRows(opportunities.crossReading)} />
      </ChapterPart>
      <ChapterPart id="oportunidades-espacos" title="Espaços do mercado">
        <SpaceList spaces={opportunities.spaces} />
      </ChapterPart>
    </ChapterSection>
  )
}
