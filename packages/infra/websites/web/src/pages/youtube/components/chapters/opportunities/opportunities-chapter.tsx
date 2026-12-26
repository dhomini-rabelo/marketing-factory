import type { YoutubeResearch } from '@/api/models/youtube-research'
import { CrossReadingTable } from '@/pages/youtube/components/chapters/opportunities/cross-reading-table'
import { SpaceList } from '@/pages/youtube/components/chapters/opportunities/space-list'
import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterPart } from '@/pages/youtube/components/study/chapter-part'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import type { ChapterPartLink } from '@/pages/youtube/utils/chapters'
import { OPEN_ROW_NOTE } from '@/pages/youtube/utils/study-labels'

const OPPORTUNITIES_PARTS: ChapterPartLink[] = [
  { id: 'oportunidades-leitura', label: 'Leitura cruzada' },
  { id: 'oportunidades-espacos', label: 'Espaços do mercado' },
]

export function OpportunitiesChapter({ research }: { research: YoutubeResearch }) {
  const { opportunities } = research.chapters

  return (
    <ChapterSection chapterId="opportunities">
      <ChapterOpening opening={opportunities.opening} parts={OPPORTUNITIES_PARTS} />
      <ChapterPart id="oportunidades-leitura" title="Leitura cruzada" note={OPEN_ROW_NOTE}>
        <CrossReadingTable crossReading={opportunities.crossReading} />
      </ChapterPart>
      <ChapterPart id="oportunidades-espacos" title="Espaços do mercado">
        <SpaceList spaces={opportunities.spaces} />
      </ChapterPart>
    </ChapterSection>
  )
}
