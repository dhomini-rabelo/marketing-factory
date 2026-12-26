import type { YoutubeResearch } from '@/api/models/youtube-research'
import { ConclusionList } from '@/layout/components/research/conclusion-list'
import { ReadingCoverage } from '@/layout/components/research/reading-coverage'
import { SampleCounts } from '@/pages/youtube/components/chapters/summary/sample-counts'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { buildYoutubeResearchScope } from '@/pages/youtube/utils/youtube-research-scope'

const SUMMARY_PARTS = [
  { id: 'conclusoes', label: 'Conclusões' },
  { id: 'coleta', label: 'O que foi lido' },
]

export function SummaryChapter({ research }: { research: YoutubeResearch }) {
  const { summary } = research.chapters

  return (
    <ChapterSection chapterId="summary" scope={buildYoutubeResearchScope(research.homeMarket)}>
      <ChapterOpening opening={summary.opening} parts={SUMMARY_PARTS} />
      <ChapterPart id="conclusoes" title="Conclusões" note="cada uma com as evidências que a sustentam">
        <ConclusionList conclusions={summary.conclusions} />
      </ChapterPart>
      <ChapterPart id="coleta" title="O que foi lido">
        <ReadingCoverage reading={summary.reading}>
          <SampleCounts sample={research.sample} />
        </ReadingCoverage>
      </ChapterPart>
    </ChapterSection>
  )
}
