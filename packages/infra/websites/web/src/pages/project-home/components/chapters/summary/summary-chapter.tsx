import type { MarketChapterId, MarketSummaryChapter } from '@/api/models/market-research'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { ConclusionList } from '@/layout/components/research/conclusion-list'
import { CrossReadingTable } from '@/layout/components/research/cross-reading-table'
import { ReadingCoverage } from '@/layout/components/research/reading-coverage'
import { SpaceList } from '@/layout/components/research/space-list'
import { OPEN_ROW_NOTE } from '@/layout/utils/research/research-labels'
import type { ChapterPartLink, ResearchScope } from '@/layout/utils/research/research-scope'
import { buildCrossReadingRows } from '@/pages/project-home/utils/build-cross-reading-rows'

const SUMMARY_PARTS: ChapterPartLink[] = [
  { id: 'resumo-conclusoes', label: 'Conclusões' },
  { id: 'resumo-cruzamento', label: 'Cruzamento por dor' },
  { id: 'resumo-espacos', label: 'Espaços' },
  { id: 'resumo-leitura', label: 'O que foi lido' },
]

type SummaryChapterProps = {
  chapter: MarketSummaryChapter
  scope: ResearchScope<MarketChapterId>
}

export function SummaryChapter({ chapter, scope }: SummaryChapterProps) {
  return (
    <ChapterSection chapterId="summary" scope={scope}>
      <ChapterOpening opening={chapter.opening} parts={SUMMARY_PARTS} />
      <ChapterPart id="resumo-conclusoes" title="Conclusões" note="cada uma com as evidências que a sustentam">
        <ConclusionList conclusions={chapter.conclusions} />
      </ChapterPart>
      <ChapterPart id="resumo-cruzamento" title="Cruzamento por dor" note={OPEN_ROW_NOTE}>
        <CrossReadingTable rows={buildCrossReadingRows(chapter.crossReading)} />
      </ChapterPart>
      <ChapterPart id="resumo-espacos" title="Espaços">
        <SpaceList spaces={chapter.spaces} />
      </ChapterPart>
      <ChapterPart id="resumo-leitura" title="O que foi lido">
        <ReadingCoverage reading={chapter.reading} />
      </ChapterPart>
    </ChapterSection>
  )
}
